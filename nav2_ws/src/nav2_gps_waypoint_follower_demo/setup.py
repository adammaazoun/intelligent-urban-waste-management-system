from setuptools import find_packages, setup
import os
from glob import glob

package_name = 'nav2_gps_waypoint_follower_demo'

def get_model_files_with_structure(base_directory):
    """
    Returns a list of tuples (destination, [files]) that preserves directory structure
    """
    data_files = []
    
    for root, dirs, filenames in os.walk(base_directory):
        if filenames:
            # Calculate the relative path from base_directory
            rel_dir = os.path.relpath(root, base_directory)
            
            # Create destination path
            if rel_dir == '.':
                dest = os.path.join('share', package_name, 'models', 'osm_street_model')
            else:
                dest = os.path.join('share', package_name, 'models', 'osm_street_model', rel_dir)
            
            # Get all files in this directory
            files = [os.path.join(root, f) for f in filenames]
            
            data_files.append((dest, files))
    
    return data_files

setup(
    name=package_name,
    version='0.0.1',
    packages=find_packages(exclude=['test']),
    data_files=[
        ('share/ament_index/resource_index/packages',
            ['resource/' + package_name]),
        ('share/' + package_name, ['package.xml']),
        (os.path.join('share', package_name, 'launch'), glob('launch/*.py')),
        (os.path.join('share', package_name, 'config'), glob('config/*')),
        (os.path.join('share', package_name, 'urdf'), glob('urdf/*')),
        (os.path.join('share', package_name, 'worlds'), glob('worlds/*')),
        
        # Install the turtlebot model (keep this existing structure)
        (os.path.join('share', package_name, 'models/turtlebot_waffle_gps'),
         glob('models/turtlebot_waffle_gps/*')),
    ] + get_model_files_with_structure('models/osm_street_model'),  # Add the structured files
    
    install_requires=['setuptools'],
    zip_safe=True,
    maintainer='root',
    maintainer_email='pedro.gonzalez@eia.edu.co',
    description='Demo package for following GPS waypoints with nav2',
    license='MIT',
    tests_require=['pytest'],
    entry_points={
        'console_scripts': [
            'gps_inverter.py = nav2_gps_waypoint_follower_demo.gps_inverter:main',
            'logged_waypoint_follower = nav2_gps_waypoint_follower_demo.logged_waypoint_follower:main',
            'interactive_waypoint_follower = nav2_gps_waypoint_follower_demo.interactive_waypoint_follower:main',
            'gps_waypoint_logger = nav2_gps_waypoint_follower_demo.gps_waypoint_logger:main',
        ],
    },
)