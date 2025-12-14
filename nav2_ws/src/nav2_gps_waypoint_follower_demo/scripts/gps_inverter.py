#!/usr/bin/env python3
"""
Simple GPS coordinate inverter to fix mirroring
"""

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import NavSatFix
import copy


class GPSInverter(Node):
    def __init__(self):
        super().__init__('gps_inverter')
        
        self.initial_lat = None
        self.initial_lon = None
        self.initial_set = False
        
        self.gps_sub = self.create_subscription(
            NavSatFix,
            '/gps/fix',
            self.gps_callback,
            10
        )
        
        self.gps_pub = self.create_publisher(
            NavSatFix,
            '/gps/fix_corrected',
            10
        )
        
        self.get_logger().info("=" * 60)
        self.get_logger().info("GPS Inverter Started")
        self.get_logger().info("This will mirror GPS coordinates to fix the issue")
        self.get_logger().info("Input:  /gps/fix")
        self.get_logger().info("Output: /gps/fix_corrected")
        self.get_logger().info("=" * 60)

    def gps_callback(self, msg):
        if not self.initial_set:
            self.initial_lat = msg.latitude
            self.initial_lon = msg.longitude
            self.initial_set = True
            self.get_logger().info(
                f"Reference: Lat={self.initial_lat:.6f}, Lon={self.initial_lon:.6f}"
            )
        
        inverted_msg = copy.deepcopy(msg)
        
        lat_diff = msg.latitude - self.initial_lat
        lon_diff = msg.longitude - self.initial_lon
        
        inverted_msg.latitude = self.initial_lat - lat_diff
        inverted_msg.longitude = self.initial_lon - lon_diff
        
        self.gps_pub.publish(inverted_msg)


def main(args=None):
    rclpy.init(args=args)
    node = GPSInverter()
    
    try:
        rclpy.spin(node)
    except KeyboardInterrupt:
        pass
    finally:
        node.destroy_node()
        rclpy.shutdown()


if __name__ == '__main__':
    main()
