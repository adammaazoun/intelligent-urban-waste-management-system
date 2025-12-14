import os

from ament_index_python.packages import get_package_share_directory
from launch import LaunchDescription
from launch.actions import DeclareLaunchArgument, IncludeLaunchDescription
from launch.conditions import IfCondition
from launch.launch_description_sources import PythonLaunchDescriptionSource
from launch.substitutions import LaunchConfiguration
from launch_ros.actions import Node
from nav2_common.launch import RewrittenYaml


def generate_launch_description():

    # === Directories ===
    pkg_demo = get_package_share_directory('nav2_gps_waypoint_follower_demo')
    pkg_bringup = get_package_share_directory('nav2_bringup')
    pkg_ros_gz_sim = get_package_share_directory('ros_gz_sim')

    # === Launch Arguments ===
    use_sim_time = LaunchConfiguration('use_sim_time')
    headless = LaunchConfiguration('headless')
    use_rviz = LaunchConfiguration('use_rviz')

    declare_use_sim_time = DeclareLaunchArgument(
        'use_sim_time', default_value='True', description='Use simulation clock'
    )
    declare_headless = DeclareLaunchArgument(
        'headless', default_value='True', description='Run Gazebo without GUI'
    )
    declare_use_rviz = DeclareLaunchArgument(
        'use_rviz', default_value='True', description='Start RVIZ'
    )

    # === Nav2 parameters ===
    params_dir = os.path.join(pkg_demo, "config")
    nav2_params = os.path.join(params_dir, "nav2_no_map_params.yaml")
    configured_params = RewrittenYaml(
        source_file=nav2_params,
        root_key="",
        param_rewrites={},
        convert_types=True
    )

    world_path = os.path.join(pkg_demo, 'worlds', 'tunisia_gps.world')

    # === Gazebo Launch ===
    gz_sim = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(pkg_ros_gz_sim, 'launch', 'gz_sim.launch.py')
        ),
        launch_arguments={
            'gz_args': f'{world_path} -r',
            'headless': headless,
        }.items()
    )

    # === Robot State Publisher ===
    urdf = os.path.join(pkg_demo, "urdf", "turtlebot3_waffle_gps.urdf")
    robot_description = open(urdf, 'r').read()
    robot_state_publisher = Node(
        package="robot_state_publisher",
        executable="robot_state_publisher",
        output="screen",
        parameters=[{
            "use_sim_time": use_sim_time,
            "robot_description": robot_description
        }]
    )

    # === ROS-GZ Bridge ===
    bridge_config = os.path.join(pkg_demo, "config", "turtlebot3_waffle_gps_bridge.yaml")

    ros_gz_bridge = Node(
        package='ros_gz_bridge',
        executable='parameter_bridge',
        name='parameter_bridge',
        output='screen',
        parameters=[
            {'config_file': bridge_config},
            {'use_sim_time': use_sim_time}
        ],
        remappings=[
            ('/odom', '/odom'),
            ('/imu', '/imu'),
            ('/gps/fix', '/gps/fix'),
            ('/cmd_vel', '/cmd_vel')
        ]
    )

    # === Spawn Robot ===
    spawn_robot = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(pkg_ros_gz_sim, "launch", "create", "create.launch.py")
        ),
        launch_arguments={
            'entity_name': 'turtlebot3_waffle_gps',
            'topic': 'robot_description',
            'x': '0.0', 'y': '0.0', 'z': '0.0'
        }.items()
    )

    # === EKF (GPS + IMU Fusion) ===
    robot_localization = TimerAction(
        period=3.0,
        actions=[
            IncludeLaunchDescription(
                PythonLaunchDescriptionSource(
                    os.path.join(pkg_demo, 'launch', 'dual_ekf_navsat.launch.py')
                ),
                launch_arguments={
                    'use_sim_time': 'True'
                }.items()
            )
        ]
    )


    # === NAV2 Bringup ===
    nav2_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(pkg_bringup, "launch", "navigation_launch.py")
        ),
        launch_arguments={
            "use_sim_time": "True",
            "params_file": configured_params,
            "autostart": "True"
        }.items()
    )

    # === RVIZ ===
    rviz_launch = IncludeLaunchDescription(
        PythonLaunchDescriptionSource(
            os.path.join(pkg_bringup, "launch", "rviz_launch.py")
        ),
        condition=IfCondition(use_rviz)
    )

    nav2_bringup_dir = get_package_share_directory('nav2_bringup')

    # === Load Nav2 Parameters ===
    nav2_params_file = os.path.join(
    pkg_demo,
    "config",
    "nav2_no_map_params.yaml"
)

nav2_launch = IncludeLaunchDescription(
    PythonLaunchDescriptionSource(
        os.path.join(get_package_share_directory("nav2_bringup"), "launch", "navigation_launch.py")
    ),
    launch_arguments={
        "use_sim_time": "True",
        "params_file": nav2_params_file,
        "autostart": "False"
    }.items()
)


    





    # === Return LaunchDescription ===
    return LaunchDescription([
    declare_use_sim_time,
    declare_headless,
    declare_use_rviz,

    # 1. Gazebo FIRST
    gz_sim,

    # 2. Robot Spawn AFTER Gazebo is running
    spawn_robot,

    # 3. State publisher and bridge (TF + sensor pipeline)
    robot_state_publisher,
    ros_gz_bridge,

   
])

