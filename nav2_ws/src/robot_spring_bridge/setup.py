from setuptools import setup

package_name = 'robot_spring_bridge'

setup(
    name=package_name,
    version='0.0.0',
    packages=[package_name, f"{package_name}.nodes"],
    data_files=[
        ('share/ament_index/resource_index/packages',
            ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
        ('share/' + package_name + '/launch', ['launch/bridge.launch.py']),
    ],
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer='adam',
    maintainer_email='adam@example.com',
    description='Bridge between robot and spring backend',
    license='Apache License 2.0',
    tests_require=['pytest'],
    entry_points={
        'console_scripts': [
            'gps_forwarder = robot_spring_bridge.nodes.gps_forwarder_node:main',
            'mission_receiver = robot_spring_bridge.nodes.mission_receiver_node:main',
        ],
    },
)
