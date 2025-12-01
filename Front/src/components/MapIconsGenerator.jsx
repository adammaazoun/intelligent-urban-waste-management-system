import TruckCard from './TruckCard';
import BinCard from './BinCard';
import { Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import { renderToStaticMarkup } from 'react-dom/server';
import { Truck, Trash2 } from 'lucide-react';
import { useRef, useEffect } from 'react';
import MarkerClusterGroup from "react-leaflet-markercluster";


const MapGrid = ({ data, selectedItemId, setItemIdToStorage }) => {
    const markerRefs = useRef({});
    const map = useMap();

    // make cards open when selectedItemId in the Sidebardata changes
    useEffect(() => {
        console.log("working !!!!!!!!!!!!!!!!!!!!");
        
        if (!selectedItemId) return;

        const keys = Object.keys(markerRefs.current || {});

        // Try several matching strategies to account for ID formatting differences (e.g. T001 vs T0001)
        let matchKey = keys.find(k => k === selectedItemId || k.endsWith(selectedItemId) || selectedItemId.endsWith(k) || k.includes(selectedItemId) || selectedItemId.includes(k));

        if (!matchKey) {
            // Normalize by removing leading zeros from the numeric part
            const normalize = (id) => id.replace(/(\D*)(0+)(\d+)$/, (m, p1, zeros, num) => `${p1}${num}`);
            const normSelected = normalize(selectedItemId);
            matchKey = keys.find(k => normalize(k) === normSelected);
        }

        if (!matchKey) {
            console.warn('MapGrid: no marker key matched for selectedItemId', selectedItemId);
            return;
        }

        const marker = markerRefs.current[matchKey];
        if (!marker) {
            console.warn('MapGrid: found matchKey but no marker instance', matchKey);
            return;
        }

        try {
            // Close any open popup, pan to marker and open its popup
            map.closePopup();
            const latlng = typeof marker.getLatLng === 'function' ? marker.getLatLng() : null;
            if (latlng && map) map.setView(latlng, map.getZoom(), { animate: true });
            if (typeof marker.openPopup === 'function') marker.openPopup();
            console.log('MapGrid: opened popup for', matchKey);
        } catch (err) {
            console.error('MapGrid: error opening popup for', matchKey, err);
        }
    }, [selectedItemId, map]);

    // Render a Lucide icon to an SVG string and force a solid fill color.
    function svgForIcon(IconComponent, size = 16, fill = '#6b7280') {
        const raw = renderToStaticMarkup(<IconComponent size={size} />);
        // Insert fill and remove stroke to give a filled appearance.
        return raw.replace('<svg', `<svg fill="${fill}" stroke="none"`);
    }

    function createCircleDivIcon(svgString, borderColor = '#3b82f6') {
        const diameter = 36;
        const html = `
            <div style="width:${diameter}px;height:${diameter}px;border-radius:50%;background:#ffffff;border:2px solid ${borderColor};display:flex;align-items:center;justify-content:center;">
                ${svgString}
            </div>
        `;
        // create a div icon using Leaflet's divIcon
        return L.divIcon({
            html,
            className: '',
            iconSize: [diameter, diameter],
            iconAnchor: [Math.round(diameter / 2), diameter],
        });
    }

    // Prepare icons will be pinned in the map
    const truckSvg = svgForIcon(Truck, 20, '#6b7280');    // icon, size, fill icon color
    const trashSvg = svgForIcon(Trash2, 20, '#6b7280');

    const truckIcon = createCircleDivIcon(truckSvg, '#3b82f6');     // TODO: the color must be changed here based in the bin status
    const trashIcon = createCircleDivIcon(trashSvg, '#29ab87');

    return (
        <>
            {
            data.map((item, index) => {
                const isTruck = item.id.slice(0, 1) === 'T';
                const icon = isTruck ? truckIcon : trashIcon;
                return (
                    <Marker
                        key={`${item.id}-${index}`}
                        position={[item.location.latitude, item.location.longitude]}
                        icon={icon}
                        ref={(marker) => {
                            if (marker) markerRefs.current[item.id] = marker;
                        }}
                        eventHandlers={{
                            click: () => {
                                setItemIdToStorage("selectedItemId", item.id);
                            }
                        }}
                    >
                        <Popup
                            closeButton={false}
                            offset={[0, -22]}
                        >
                            {isTruck ? <TruckCard truck={item} /> : <BinCard bin={item} />}
                        </Popup>
                    </Marker>
                )
            })
            }
        </>
    )
}

export default MapGrid