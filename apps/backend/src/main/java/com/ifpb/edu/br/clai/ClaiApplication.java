package com.ifpb.edu.br.clai;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@EnableScheduling
public class ClaiApplication {

	public static void main(String[] args) {
		SpringApplication.run(ClaiApplication.class, args);
	}

}
