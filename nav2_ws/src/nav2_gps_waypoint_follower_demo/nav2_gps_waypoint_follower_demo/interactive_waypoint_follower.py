#!/usr/bin/env python3
"""
Interactive GPS Waypoint Commander with Debug Logging
"""

import rclpy
from rclpy.node import Node
from nav2_simple_commander.robot_navigator import BasicNavigator
from geometry_msgs.msg import PointStamped
from nav2_gps_waypoint_follower_demo.utils.gps_utils import latLonYaw2Geopose


class InteractiveGpsWpCommander(Node):
    """
    ROS2 node to send GPS waypoints to Nav2 received from Mapviz's point click publisher
    """

    def __init__(self):
        super().__init__(node_name="gps_wp_commander")
        
        # Add timer to check connection periodically
        self.message_received = False
        self.create_timer(5.0, self.status_check)
        
        self.navigator = BasicNavigator("basic_navigator")

        self.mapviz_wp_sub = self.create_subscription(
            PointStamped, "/clicked_point", self.mapviz_wp_cb, 10)
        
        self.get_logger().info("=" * 60)
        self.get_logger().info("GPS Waypoint Commander Started!")
        self.get_logger().info("=" * 60)
        self.get_logger().info("Subscribed to: /clicked_point")
        self.get_logger().info("Waiting for GPS waypoint clicks from Mapviz...")
        self.get_logger().info("Make sure Mapviz is configured to publish in 'wgs84' frame")
        self.get_logger().info("=" * 60)

    def status_check(self):
        """Periodic status check to help debug"""
        if not self.message_received:
            self.get_logger().info("Still waiting for clicks... (Make sure Mapviz is running)")
            
            # Check subscriber count
            num_connections = self.count_publishers('/clicked_point')
            self.get_logger().info(f"Number of publishers on /clicked_point: {num_connections}")
            
            if num_connections == 0:
                self.get_logger().warn("No publishers detected on /clicked_point!")
                self.get_logger().warn("Troubleshooting:")
                self.get_logger().warn("  1. Is Mapviz running?")
                self.get_logger().warn("  2. Is the Point Click Publisher plugin enabled?")
                self.get_logger().warn("  3. Check: ros2 topic list | grep clicked_point")

    def mapviz_wp_cb(self, msg: PointStamped):
        """
        Clicked point callback, sends received point to nav2 gps waypoint follower if its a geographic point
        """
        self.message_received = True
        
        self.get_logger().info("=" * 60)
        self.get_logger().info("📍 RECEIVED CLICK!")
        self.get_logger().info(f"Frame: {msg.header.frame_id}")
        self.get_logger().info(f"Point: x={msg.point.x:.6f}, y={msg.point.y:.6f}, z={msg.point.z:.6f}")
        
        if msg.header.frame_id != "wgs84":
            self.get_logger().error(
                f"❌ WRONG FRAME: Received '{msg.header.frame_id}', expected 'wgs84'")
            self.get_logger().error(
                "Please configure Mapviz Point Click Publisher to use 'wgs84' frame")
            self.get_logger().info("=" * 60)
            return

        self.get_logger().info(f"✓ Correct frame! GPS Coordinates:")
        self.get_logger().info(f"  Latitude:  {msg.point.y:.6f}°")
        self.get_logger().info(f"  Longitude: {msg.point.x:.6f}°")

        # Wait for Nav2 to be ready
        self.get_logger().info("Waiting for Nav2 to become active...")
        try:
            self.navigator.waitUntilNav2Active(localizer='robot_localization')
            self.get_logger().info("✓ Nav2 is active!")
        except Exception as e:
            self.get_logger().error(f"❌ Failed to activate Nav2: {e}")
            self.get_logger().info("=" * 60)
            return

        # Convert to geopose and send to navigator
        try:
            wp = [latLonYaw2Geopose(msg.point.y, msg.point.x)]
            self.get_logger().info("📤 Sending waypoint to Nav2...")
            
            self.navigator.followGpsWaypoints(wp)
            
            # Check result
            if self.navigator.isTaskComplete():
                self.get_logger().info("✅ WAYPOINT REACHED SUCCESSFULLY!")
            else:
                self.get_logger().warn("⚠️ Navigation incomplete or cancelled")
                
        except Exception as e:
            self.get_logger().error(f"❌ Error during navigation: {str(e)}")
        
        self.get_logger().info("=" * 60)
        self.get_logger().info("Ready for next waypoint...")


def main():
    rclpy.init()
    
    try:
        gps_wpf = InteractiveGpsWpCommander()
        rclpy.spin(gps_wpf)
    except KeyboardInterrupt:
        print("\nShutting down GPS Waypoint Commander...")
    finally:
        rclpy.shutdown()


if __name__ == "__main__":
    main()