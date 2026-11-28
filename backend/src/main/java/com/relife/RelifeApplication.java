package com.relife;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

import java.util.TimeZone;

@SpringBootApplication
public class RelifeApplication {

    public static void main(String[] args) {
        // Enforce UTC timezone for all date/time operations as specified in SRS 3.4
        TimeZone.setDefault(TimeZone.getTimeZone("UTC"));
        SpringApplication.run(RelifeApplication.class, args);
    }
}

