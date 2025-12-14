import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.conditions import IfCondition
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    
    # Get package directories
    pkg_demo = get_package_share_directory('nav2_gps_waypoint_follower_demo')
    pkg_ros_gz_sim = get_package_share_directory('ros_gz_sim')
    pkg_nav2_bringup = get_package_share_directory('nav2_bringup')
    
    # Launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time')
    headless = LaunchConfiguration('headless')
    use_rviz = LaunchConfiguration('use_rviz')
    use_mapviz = LaunchConfiguration('use_mapviz')
    
    declare_use_sim_time = DeclareLaunchArgument(
        'use_sim_time', 
        default_value='True', 
        description='Use simulation (Gazebo) clock if true'
    )
    
    declare_headless = DeclareLaunchArgument(
        'headless', 
        default_value='False',
        description='Run Gazebo without GUI if true'
    )
    
    declare_use_rviz = DeclareLaunchArgument(
        'use_rviz',
        default_value='False',
        description='Start RVIZ'
    )
    
    declare_use_mapviz = DeclareLaunchArgument(
        'use_mapviz',
        default_value='True',
        description='Start Mapviz'
    )
    
    # Set Gazebo model paths
    gazebo_model_path_external = os.path.join(os.path.expanduser('~'), 'Desktop', 'gazebo_models')
    gazebo_model_path_project = os.path.join(pkg_demo, 'models')
    current_gz_path = os.environ.get('GZ_SIM_RESOURCE_PATH', '')
    
    model_paths = [gazebo_model_path_external, gazebo_model_path_project]
    if current_gz_path:
        model_paths.append(current_gz_path)
    
    os.environ['GZ_SIM_RESOURCE_PATH'] = ':'.join(model_paths)
    
    print(f"GZ_SIM_RESOURCE_PATH set to: {os.environ['GZ_SIM_RESOURCE_PATH']}")
    
    # World file path - use tunisia_gps.world
    world_file = os.path.join(pkg_demo, 'worlds', 'tunisia_gps.world')
    
    if not os.path.exists(world_file):
        print(f"WARNING: World file not found at {world_file}")
        world_file = os.path.join(gazebo_model_path_external, 'worlds', 'tunisia_gps.world')
    
    print(f"Using world file: {world_file}")
    
    # --- Gazebo Launch ---
    gz_sim_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(pkg_ros_gz_sim, 'launch', 'gz_sim.launch.py')
        ),
        launch_arguments={
            'gz_args': world_file + ' -r',
            'headless': headless,
        }.items()
    )
    
    # Robot URDF
    urdf = os.path.join(pkg_demo, 'urdf', 'turtlebot3_waffle_gps.urdf')
    
    with open(urdf, 'r') as infp:
        robot_description = infp.read()
    
    # Robot State Publisher
    robot_state_publisher_node = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        name='robot_state_publisher',
        output='screen',
        parameters=[{
            'use_sim_time': use_sim_time,
            'robot_description': robot_description
        }]
    )
    
    # ROS-GZ Bridge
    config_file = os.path.join(pkg_demo, 'config', 'turtlebot3_waffle_gps_bridge.yaml')
    
    ros_gz_bridge = Node(
        package='ros_gz_bridge',
        executable='parameter_bridge',
        name='parameter_bridge',
        output='screen',
        parameters=[
            {'config_file': config_file},
            {'use_sim_time': use_sim_time}
        ],
        remappings=[
            ('/odom', '/odom'),
            ('/imu', '/imu'),
            ('/gps/fix', '/gps/fix'),
            ('/cmd_vel', '/cmd_vel'),
            ('/scan', '/scan'),
            ('/joint_states', '/joint_states')
        ]
    )
    
    # Robot Spawn
    spawn_turtlebot_node = Node(
        package='ros_gz_sim',
        executable='create',
        name='spawn_turtlebot',
        arguments=[
            '-name', 'turtlebot3_waffle_gps',
            '-topic', 'robot_description',
            '-x', '0.0',
            '-y', '0.0',
            '-z', '0.5'
        ],
        output='screen'
    )
    
    # RVIZ Node
    rviz_node = Node(
        package='rviz2',
        executable='rviz2',
        name='rviz2',
        output='screen',
        arguments=[
            '-d',
            os.path.join(pkg_nav2_bringup, 'rviz', 'nav2_default_view.rviz')
        ],
        parameters=[{'use_sim_time': use_sim_time}],
        condition=IfCondition(use_rviz)
    )
    
    # --- MAPVIZ SECTION (Same as working Sonoma version) ---
    
    # Mapviz configuration
    mapviz_config = os.path.join(pkg_demo, 'config', 'gps_wpf_demo.mvc')
    
    # Mapviz node
    mapviz_node = Node(
        package='mapviz',
        executable='mapviz',
        name='mapviz',
        parameters=[mapviz_config],
        output='screen',
        condition=IfCondition(use_mapviz)
    )
    
    # Initialize origin - sets local XY origin from first GPS fix
    initialize_origin_node = Node(
        package='swri_transform_util',
        executable='initialize_origin.py',
        name='initialize_origin',
        remappings=[('fix', 'gps/fix')],
        condition=IfCondition(use_mapviz)
    )
    
    # Static transform publisher: map -> local_xy_origin
    static_transform_node = Node(
        package='tf2_ros',
        executable='static_transform_publisher',
        name='swri_transform',
        arguments=['0', '0', '0', '0', '0', '0', 'map', 'local_xy_origin'],
        condition=IfCondition(use_mapviz)
    )
    
    return LaunchDescription([
        # Launch arguments
        declare_use_sim_time,
        declare_headless,
        declare_use_rviz,
        declare_use_mapviz,
        
        # Gazebo Sim Launch
        gz_sim_launch,
        
        # Robot infrastructure
        robot_state_publisher_node,
        ros_gz_bridge,
        spawn_turtlebot_node,
        
        # Visualization
        rviz_node,
        
        # Mapviz (only if use_mapviz:=True)
        static_transform_node,
        initialize_origin_node,
        mapviz_node,
    ])
