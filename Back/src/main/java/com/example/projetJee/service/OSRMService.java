package com.example.projetJee.service;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.Locale;

@Service
public class OSRMService {

    private final RestTemplate restTemplate = new RestTemplate();

    public String getRoute(double lon1, double lat1, double lon2, double lat2) {

        String url = String.format(
                Locale.US,
                "http://router.project-osrm.org/route/v1/driving/%f,%f;%f,%f?overview=full&geometries=geojson",
                lon1, lat1, lon2, lat2
        );


        return restTemplate.getForObject(url, String.class);
    }
}

