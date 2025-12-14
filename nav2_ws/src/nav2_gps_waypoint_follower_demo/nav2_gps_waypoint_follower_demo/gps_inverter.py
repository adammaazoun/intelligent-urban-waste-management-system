#!/usr/bin/env python3
"""
Simple GPS coordinate inverter to fix mirroring
This inverts the GPS coordinates before they reach navsat_transform
"""

import rclpy
from rclpy.node import Node
from sensor_msgs.msg import NavSatFix
import copy


class GPSInverter(Node):
    def __init__(self):
        super().__init__('gps_inverter')
        
        # Get initial GPS position to use as reference
        self.initial_lat = None
        self.initial_lon = None
        self.initial_set = False
        
        # Subscribe to original GPS
        self.gps_sub = self.create_subscription(
            NavSatFix,
            '/gps/fix',
            self.gps_callback,
            10
        )
        
        # Publish inverted GPS
        self.gps_pub = self.create_publisher(
            NavSatFix,
            '/gps/fix_corrected',
            10
        )
        
        self.get_logger().info("GPS Inverter started")
        self.get_logger().info("This will mirror GPS coordinates around initial position")
        self.get_logger().info("Subscribing: /gps/fix")
        self.get_logger().info("Publishing: /gps/fix_corrected")

    def gps_callback(self, msg):
        """Invert GPS coordinates around initial position"""
        
        # Set initial position as reference
        if not self.initial_set:
            self.initial_lat = msg.latitude
            self.initial_lon = msg.longitude
            self.initial_set = True
            self.get_logger().info(
                f"Reference set: Lat={self.initial_lat:.6f}, Lon={self.initial_lon:.6f}"
            )
        
        # Create inverted message
        inverted_msg = copy.deepcopy(msg)
        
        # Invert coordinates around initial position
        # This mirrors the GPS readings to match the robot's actual position
        lat_diff = msg.latitude - self.initial_lat
        lon_diff = msg.longitude - self.initial_lon
        
        inverted_msg.latitude = self.initial_lat - lat_diff
        inverted_msg.longitude = self.initial_lon - lon_diff
        
        # Publish corrected GPS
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