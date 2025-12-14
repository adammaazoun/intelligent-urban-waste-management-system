from launch import LaunchDescription
from launch_ros.actions import Node
from launch.actions import ExecuteProcess

def generate_launch_description():
    return LaunchDescription([
        Node(
            package='robot_spring_bridge',
            executable='mission_receiver',
            name='mission_receiver',
            output='screen',
        ),
        Node(
            package='robot_spring_bridge',
            executable='gps_forwarder',
            name='gps_forwarder',
            output='screen',
        ),
        ExecuteProcess(
            cmd=["uvicorn", "robot_spring_bridge.api:app", "--host", "0.0.0.0", "--port", "8000"],
            output="screen"
        )
    ])
