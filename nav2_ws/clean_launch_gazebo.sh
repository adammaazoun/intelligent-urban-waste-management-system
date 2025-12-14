#!/bin/bash
# 1. Kill any existing Gazebo processes (more thorough)
echo "Killing existing Gazebo processes..."
pkill -9 -f "gz sim" || true
pkill -9 -f "gzserver" || true
pkill -9 gz || true
pkill -9 ruby || true
sleep 3

# 2. Clear ALL Gazebo cache/state/locks (more aggressive)
rm -rf /tmp/gz-* 2>/dev/null || true
rm -rf /tmp/.gz-* 2>/dev/null || true
rm -rf ~/.gz/sim/*/server_state.tmp 2>/dev/null || true
rm -rf ~/.gz/sim/*/server.lock 2>/dev/null || true
rm -rf /run/user/$(id -u)/gz-* 2>/dev/null || true
rm -rf ~/.gz/gui.ini 2>/dev/null || true

# 3. Start completely fresh - unset everything causing conflicts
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

# 4. Deactivate conda (Critical)
eval "$(conda shell.bash hook)" 2>/dev/null
conda deactivate 2>/dev/null || true

# 5. Set Minimal Rendering Variables (Crucial for Gazebo/NVIDIA stability)
export OGRE_GL_DISABLE_EXTENSIONS=1
export GZ_RENDER_ENGINE=ogre2

# 6. Source the ROS 2 Jazzy environment
source /opt/ros/jazzy/setup.bash

# 7. Add necessary Gazebo/Model path environment variables
# CRUCIAL FIX: Using the working GZ_SIM_RESOURCE_PATH including the Fuel cache directory.
export GZ_SIM_RESOURCE_PATH=$HOME/.gz/fuel/fuel.gazebosim.org/openrobotics/models/
export GZ_SIM_RESOURCE_PATH=$GZ_SIM_RESOURCE_PATH:/usr/share/gz/gz-fortress/worlds:/usr/share/gz/gz-fortress/models
export GZ_SIM_RESOURCE_PATH=$GZ_SIM_RESOURCE_PATH:$HOME/nav2_ws/install/nav2_gps_waypoint_follower_demo/share/nav2_gps_waypoint_follower_demo/models
export GZ_SIM_RESOURCE_PATH=$GZ_SIM_RESOURCE_PATH:/opt/ros/jazzy/share/turtlebot3_gazebo/models
export GZ_SIM_RESOURCE_PATH=$GZ_SIM_RESOURCE_PATH:/opt/ros/jazzy/share/turtlebot3_description
export IGN_GAZEBO_RESOURCE_PATH=$GZ_SIM_RESOURCE_PATH # Backup for compatibility

echo "Environment cleaned. Launching ROS 2..."
echo ""

# 8. Launch via ROS 2 with headless flag (Uses the patched launch file)
ros2 launch nav2_gps_waypoint_follower_demo gazebo_gps_world.launch.py headless:=True &

# Wait for Gazebo to initialize
echo "Waiting for Gazebo to initialize..."
sleep 8

# 9. Verify simulation is running
echo ""
echo "=== Simulation Status Check ==="
if pgrep -f "gz sim" > /dev/null; then
    echo "✓ Gazebo is running"
    
    echo ""
    echo "Available ROS2 topics:"
    ros2 topic list
    
    echo ""
    echo "=== Quick Tests ==="
    echo "Testing odometry topic..."
    timeout 2 ros2 topic echo /odom --once 2>/dev/null && echo "✓ Odometry working" || echo "⚠ No odometry yet"
    
    echo "Testing GPS topic..."
    timeout 2 ros2 topic echo /gps/fix --once 2>/dev/null && echo "✓ GPS working" || echo "⚠ No GPS yet"
    
    echo ""
    echo "=== Usage Commands ==="
    echo "Control the robot:"
    echo "  ros2 topic pub /cmd_vel geometry_msgs/msg/Twist \"{linear: {x: 0.2}, angular: {z: 0.1}}\" --rate 10"
    
    echo "Monitor odometry:"
    echo "  ros2 topic echo /odom"
    
    echo "Check GPS position:"
    echo "  ros2 topic echo /gps/fix"
    
    echo ""
    echo "Press Ctrl+C to stop the simulation"
else
    echo "❌ Gazebo failed to start. Check launch log for errors."
fi