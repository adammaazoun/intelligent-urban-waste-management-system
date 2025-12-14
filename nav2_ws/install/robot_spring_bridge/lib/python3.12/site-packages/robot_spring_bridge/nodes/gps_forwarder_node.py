import rclpy
from rclpy.node import Node
from sensor_msgs.msg import NavSatFix
import requests

SPRING_URL = "http://localhost:9090/api/trucks/T001"

class GPSForwarder(Node):
    def __init__(self):
        super().__init__('gps_forwarder')

        self.subscription = self.create_subscription(
            NavSatFix,
            '/gps/fix',
            self.send_location,
            10
        )

    def send_location(self, msg):
        try:
            payload = {
                "location": {
                    "latitude": msg.latitude,
                    "longitude": msg.longitude
                }
            }
            requests.put(SPRING_URL, json=payload)
        except Exception as e:
            self.get_logger().error(str(e))
    

def main():
    rclpy.init()
    node = GPSForwarder()
    rclpy.spin(node)
    rclpy.shutdown()
