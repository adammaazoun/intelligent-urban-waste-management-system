#!/bin/bash

# 1. Kill EVERYTHING (including accumulated robot_state_publishers)
echo "Killing ALL existing processes..."
pkill -9 -f "robot_state_publisher" || true
pkill -9 -f "parameter_bridge" || true
pkill -9 -f "gz sim" || true
pkill -9 -f "gzserver" || true
pkill -9 gz || true
pkill -9 ruby || true
pkill -9 -f "ros2 launch" || true
sleep 3

# 2. Clear ALL Gazebo cache/state/locks
echo "Clearing Gazebo cache..."
rm -rf /tmp/gz-* 2>/dev/null || true
rm -rf /tmp/.gz-* 2>/dev/null || true
rm -rf ~/.gz/sim/*/server_state.tmp 2>/dev/null || true
rm -rf ~/.gz/sim/*/server.lock 2>/dev/null || true
rm -rf /run/user/$(id -u)/gz-* 2>/dev/null || true
rm -rf ~/.gz/gui.ini 2>/dev/null || true

# 3. Unset conflicting environment variables
unset LIBGL_ALWAYS_SOFTWARE
unset GALLIUM_DRIVER
unset MESA_LOADER_DRIVER_OVERRIDE
unset EGL_PLATFORM
unset MESA_GL_VERSION_OVERRIDE
unset OGRE_RTShader_GLSL_VALIDATE
unset __NV_PRIME_RENDER_OFFLOAD
unset __GLX_VENDOR_LIBRARY_NAME
unset __VK_LAYER_NV_optimus
unset QT_QUICK_BACKEND
unset QT_XCB_GL_INTEGRATION
unset QT_OPENGL
unset DRI_PRIME

# 4. Deactivate conda
eval "$(conda shell.bash hook)" 2>/dev/null
conda deactivate 2>/dev/null || true

# 5. Set rendering variables
export OGRE_GL_DISABLE_EXTENSIONS=1
export GZ_RENDER_ENGINE=ogre2

# 6. Source ROS 2 Jazzy
source /opt/ros/jazzy/setup.bash


GAZEBO_MODEL_PATH="/usr/share/gz-sim-8/models"
# 7. Set Gazebo resource paths
export GZ_SIM_RESOURCE_PATH=$HOME/.gz/fuel/fuel.gazebosim.org/openrobotics/models/
export GZ_SIM_RESOURCE_PATH=$HOME/Desktop/gazebo_models:$GZ_SIM_RESOURCE_PATH
export GZ_SIM_RESOURCE_PATH=$GZ_SIM_RESOURCE_PATH:/usr/share/gz/gz-fortress/worlds:/usr/share/gz/gz-fortress/models
export GZ_SIM_RESOURCE_PATH=$GZ_SIM_RESOURCE_PATH:$HOME/nav2_ws/install/nav2_gps_waypoint_follower_demo/share/nav2_gps_waypoint_follower_demo/models
export GZ_SIM_RESOURCE_PATH=$GZ_SIM_RESOURCE_PATH:/opt/ros/jazzy/share/turtlebot3_gazebo/models
export GZ_SIM_RESOURCE_PATH=$GZ_SIM_RESOURCE_PATH:/opt/ros/jazzy/share/turtlebot3_description

export IGN_GAZEBO_RESOURCE_PATH=$GZ_SIM_RESOURCE_PATH




MODEL_ROOT_DIR=$HOME/nav2_ws/install/nav2_gps_waypoint_follower_demo/share/nav2_gps_waypoint_follower_demo

# 2. Path to the standard Gazebo system models (This fixes 'ground_plane')
# This path might vary slightly based on your Gazebo version (e.g., gz-sim-7 or gz-sim-8)
GAZEBO_SYSTEM_MODELS_PATH="/usr/share/gz-sim-8/models" 

# 3. Path to the installed ROS 2 models (e.g., turtlebot3)
ROS2_MODELS_PATH="/opt/ros/jazzy/share/gazebo_plugins/models"

# COMBINE ALL PATHS:
# We prepend the critical paths to ensure Gazebo finds them first.
export GZ_SIM_RESOURCE_PATH=$MODEL_ROOT_DIR:$GAZEBO_SYSTEM_MODELS_PATH:$ROS2_MODELS_PATH:$GZ_SIM_RESOURCE_PATH

# Check the export to confirm it's correct
echo "GZ_SIM_RESOURCE_PATH is set to: $GZ_SIM_RESOURCE_PATH"



echo "Environment cleaned. Launching ROS 2..."
echo ""

# 8. Launch in FOREGROUND (no &) to prevent multiple instances
echo "=== Launching Gazebo Simulation ==="
ros2 launch nav2_gps_waypoint_follower_demo gazebo_gps_world.launch.py headless:=True 

# Note: This will block. Press Ctrl+C to stop everything cleanly.
