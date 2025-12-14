#!/bin/bash

# Terminal 1: Clean launch Gazebo
gnome-terminal -- bash -c "./clean_launch_gazebo_fixed.sh; exec bash"

# Terminal 2: NAV2 stack
gnome-terminal -- bash -c "ros2 launch nav2_bringup navigation_launch.py params_file:=$(ros2 pkg prefix nav2_gps_waypoint_follower_demo)/share/nav2_gps_waypoint_follower_demo/config/nav2_no_map_params.yaml use_sim_time:=True; exec bash"

# Terminal 3: Dual EKF / GPS
gnome-terminal -- bash -c "ros2 launch nav2_gps_waypoint_follower_demo dual_ekf_navsat.launch.py; exec bash"

# Terminal 4: Mapviz
gnome-terminal -- bash -c "ros2 launch nav2_gps_waypoint_follower_demo mapviz.launch.py; exec bash"

# Terminal 5: ROS2 bridge (with venv)
gnome-terminal -- bash -c "source ros2_bridge_venv/bin/activate; ros2 launch robot_spring_bridge bridge.launch.py; exec bash"
