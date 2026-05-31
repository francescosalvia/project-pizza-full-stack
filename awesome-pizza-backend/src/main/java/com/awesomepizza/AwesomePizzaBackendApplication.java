package com.awesomepizza;

import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
@Slf4j
public class AwesomePizzaBackendApplication {

  public static void main(String[] args) {
    SpringApplication.run(AwesomePizzaBackendApplication.class, args);
    log.info("Awesome Pizza Backend started successfully");
  }
}
