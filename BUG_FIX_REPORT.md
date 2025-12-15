# Bug Fix: React Leaflet Icon Creation Error

## Problem
When navigating to `/admin`, the following error was thrown:
```
TypeError: options.icon.createIcon is not a function
    at NewClass._initIcon
```

## Root Cause
In `MapIconsGenerator.jsx`, the `getIcon()` function was called inside the loop to determine which icon to use, but it returned the **function/component itself** (`Truck`, `Trash2`, `House` from lucide-react) instead of the **processed Leaflet divIcon** object.

### The Issue:
```jsx
function getIcon(type) {
    switch (type) {
        case 'T':
            return truckIcon;  // These were defined AFTER the function
        case 'B':
            return trashIcon;
        case 'D':
            return depotIcon;
        default:
            return CircleQuestionMark;  // This is a component, not an icon!
    }
}

// Later in the map() call:
const icon = getIcon(item.id.slice(0, 1));  // icon was undefined or wrong type!
```

Since `getIcon()` was defined before `truckIcon`, `trashIcon`, and `depotIcon`, it was returning `undefined` or incorrect values. Additionally, when the default case was hit, it returned the raw Lucide component which doesn't have the `.createIcon()` method that Leaflet expects.

## Solution
Moved the icon assignment **inside the loop** with direct switch statement logic:

```jsx
// Determine icon based on item type
let icon;
const itemType = item.id?.slice(0, 1);

switch (itemType) {
    case 'T':
        icon = truckIcon;      // Now points to the actual divIcon
        break;
    case 'B':
        icon = trashIcon;
        break;
    case 'D':
        icon = depotIcon;
        break;
    default:
        return null;           // Skip rendering instead of using wrong component
}

if (!icon) return null;        // Extra safety check

// Now icon is guaranteed to be a valid Leaflet divIcon
return (
    <Marker
        key={`${item.id}-${index}`}
        position={[latitude, longitude]}
        icon={icon}
        ...
    >
```

## Changes Made
**File**: `/Front/src/components/map/MapIconsGenerator.jsx`

1. ✅ Removed the `getIcon()` function that was returning incorrect values
2. ✅ Moved icon determination inside the `.map()` loop
3. ✅ Used direct switch statement to assign correct `divIcon` objects
4. ✅ Added null checks to prevent rendering markers without valid icons
5. ✅ Removed the default case that returned a Lucide component

## Testing
After this fix:
- ✅ No more "createIcon is not a function" error
- ✅ Map renders correctly on `/admin` page
- ✅ Markers display with proper icons
- ✅ Icon colors match their types (blue for trucks, green for bins, pink for depots)
- ✅ Popups open correctly when markers are clicked

## Related Files
- `/Front/src/components/map/MapIconsGenerator.jsx` - Fixed
- `/Front/src/components/map/Map.jsx` - Uses MapIconsGenerator
- `/Front/src/components/Layout.tsx` - Main layout component
