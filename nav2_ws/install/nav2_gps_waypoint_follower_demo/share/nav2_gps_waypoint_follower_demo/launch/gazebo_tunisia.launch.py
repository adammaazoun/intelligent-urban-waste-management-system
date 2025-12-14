import os
from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.conditions import IfCondition
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    pkg_dir = get_package_share_directory('nav2_gps_waypoint_follower_demo')

    # Get package directories
    pkg_demo = get_package_share_directory('nav2_gps_waypoint_follower_demo')
    pkg_ros_gz_sim = get_package_share_directory('ros_gz_sim')
    pkg_nav2_bringup = get_package_share_directory('nav2_bringup')
    
    # Launch arguments
    use_sim_time = LaunchConfiguration('use_sim_time')
    headless = LaunchConfiguration('headless')
    use_rviz = LaunchConfiguration('use_rviz')
    
    declare_use_sim_time = DeclareLaunchArgument(
        'use_sim_time', 
        default_value='True', 
        description='Use simulation (Gazebo) clock if true'
    )
    import os

from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node

def generate_launch_description():
    # Get the package share directory
    pkg_dir = get_package_share_directory('nav2_gps_waypoint_follower_demo')
    
    # Arguments
    use_sim_time = LaunchConfiguration('use_sim_time', default='True')
    headless = LaunchConfiguration('headless')
    world_name = LaunchConfiguration('world_name', default='sonoma_raceway.world')
    use_rviz = LaunchConfiguration('use_rviz')

    # Gazebo Sim includes
    pkg_ros_gz_sim = get_package_share_directory('ros_gz_sim')
    
    # The world path is constructed
    world_path = os.path.join(pkg_dir, 'worlds', 'tunisia_gps.world')

    # --- Gazebo Launch Logic (FIXED) ---
    
    # Launch Gazebo Sim, passing the headless argument directly to gz_sim.launch.py
    gz_sim_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(pkg_ros_gz_sim, 'launch', 'gz_sim.launch.py')
        ),
        launch_arguments={
            # We explicitly pass the world file and the headless flag
            'gz_args': world_path + ' -r',  # -r = real time.
            'headless': headless, # Passes the user's headless:=True/False to the underlying launch file
        }.items()
    )
    # --- END: GAZebo Launch Logic ---


    # Robot State Publisher
    urdf = os.path.join(pkg_dir, 'urdf', 'turtlebot3_waffle_gps.urdf')
    with open(urdf, 'r') as infp:
        robot_description = infp.read()
    
    robot_state_publisher_node = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        name='robot_state_publisher',
        output='screen',
        parameters=[{'use_sim_time': use_sim_time,
                     'robot_description': robot_description}]
    )

    # ROS-GZ Bridge
    config_file = os.path.join(
        pkg_dir, 'config', 'turtlebot3_waffle_gps_bridge.yaml')
        
    ros_gz_bridge = Node(
        package='ros_gz_bridge',
        executable='parameter_bridge',
        name='parameter_bridge',
        output='screen',
        parameters=[{'config_file': config_file},
                    {'use_sim_time': use_sim_time}],
        remappings=[
            ('/odom', '/odom'),
            ('/imu', '/imu'),
            ('/gps/fix', '/gps/fix'),
            ('/cmd_vel', '/cmd_vel')
        ]
    )

    # --- ROBOT SPAWN FIX ---
    # Replaces the failing IncludeLaunchDescription with a direct Node execution
    spawn_turtlebot_node = Node(
        package='ros_gz_sim',
        executable='create',
        arguments=[
            '-name', 'turtlebot3_waffle_gps',
            '-topic', 'robot_description',
            '-x', '0.0',
            '-y', '0.0',
            '-z', '0.0'
        ],
        output='screen'
    )
    # --- END ROBOT SPAWN FIX ---
    rviz_node = Node(
    package='rviz2',
    executable='rviz2',
    name='rviz2',
    output='screen',
    arguments=[
        '-d',
        os.path.join(
            get_package_share_directory('nav2_bringup'),
            'rviz',
            'nav2_default_view.rviz'
        )
    ],
    parameters=[{'use_sim_time': use_sim_time}])


    return LaunchDescription([
        # Launch arguments
        DeclareLaunchArgument('use_sim_time', default_value='True', 
                              description='Use simulation (Gazebo) clock if true'),
        DeclareLaunchArgument('headless', default_value='True', 
                              description='Run Gazebo without GUI if true'),

        DeclareLaunchArgument(
        'use_rviz',
         default_value='True',
          description='Start RVIZ'
        ),

        # Gazebo Sim Launch
        gz_sim_launch,

        # Nodes
        robot_state_publisher_node,
        ros_gz_bridge,
        rviz_node,

        spawn_turtlebot_node, # Use the new fixed node
    ])
    declare_headless = DeclareLaunchArgument(
        'headless', 
        default_value='False',
        description='Run Gazebo without GUI if true'
    )
    
    declare_use_rviz = DeclareLaunchArgument(
        'use_rviz',
        default_value='True',
        description='Start RVIZ'
    )
    
    # Gazebo Sim includes
    pkg_ros_gz_sim = get_package_share_directory('ros_gz_sim')
    
    # The world path is constructed
    world_path = os.path.join(pkg_dir, 'worlds', 'tunisia_gps.world')

    # --- Gazebo Launch Logic (FIXED) ---
    
    # Launch Gazebo Sim, passing the headless argument directly to gz_sim.launch.py
    gz_sim_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(pkg_ros_gz_sim, 'launch', 'gz_sim.launch.py')
        ),
        launch_arguments={
            # We explicitly pass the world file and the headless flag
            'gz_args': world_path + ' -r',  # -r = real time.
            'headless': headless, # Passes the user's headless:=True/False to the underlying launch file
        }.items()
    )
    # --- END: GAZebo Launch Logic ---
    
    urdf = os.path.join(pkg_dir, 'urdf', 'turtlebot3_waffle_gps.urdf')
    with open(urdf, 'r') as infp:
        robot_description = infp.read()
    
    robot_state_publisher_node = Node(
        package='robot_state_publisher',
        executable='robot_state_publisher',
        name='robot_state_publisher',
        output='screen',
        parameters=[{'use_sim_time': use_sim_time,
                     'robot_description': robot_description}]
    )

    # ROS-GZ Bridge
    config_file = os.path.join(
        pkg_dir, 'config', 'turtlebot3_waffle_gps_bridge.yaml')
        
    ros_gz_bridge = Node(
        package='ros_gz_bridge',
        executable='parameter_bridge',
        name='parameter_bridge',
        output='screen',
        parameters=[{'config_file': config_file},
                    {'use_sim_time': use_sim_time}],
        remappings=[
            ('/odom', '/odom'),
            ('/imu', '/imu'),
            ('/gps/fix', '/gps/fix'),
            ('/cmd_vel', '/cmd_vel')
        ]
    )

    # --- ROBOT SPAWN FIX ---
    # Replaces the failing IncludeLaunchDescription with a direct Node execution
    spawn_turtlebot_node = Node(
        package='ros_gz_sim',
        executable='create',
        arguments=[
            '-name', 'turtlebot3_waffle_gps',
            '-topic', 'robot_description',
            '-x', '0.0',
            '-y', '0.0',
            '-z', '0.0'
        ],
        output='screen'
    )
    # --- END ROBOT SPAWN FIX ---
    rviz_node = Node(
    package='rviz2',
    executable='rviz2',
    name='rviz2',
    output='screen',
    arguments=[
        '-d',
        os.path.join(
            get_package_share_directory('nav2_bringup'),
            'rviz',
            'nav2_default_view.rviz'
        )
    ],
    parameters=[{'use_sim_time': use_sim_time}])


    return LaunchDescription([
        # Launch arguments
        DeclareLaunchArgument('use_sim_time', default_value='True', 
                              description='Use simulation (Gazebo) clock if true'),
        DeclareLaunchArgument('headless', default_value='True', 
                              description='Run Gazebo without GUI if true'),

        DeclareLaunchArgument(
        'use_rviz',
         default_value='True',
          description='Start RVIZ'
        ),

        # Gazebo Sim Launch
        gz_sim_launch,

        # Nodes
        robot_state_publisher_node,
        ros_gz_bridge,
        rviz_node,

        spawn_turtlebot_node, # Use the new fixed node
    ])