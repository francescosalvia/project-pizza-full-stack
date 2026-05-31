package com.awesomepizza.controller;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;

public class AbstractOrderTest {
  @Autowired private ObjectMapper objectMapper;

  protected String generateRequestJson(Object request) throws JsonProcessingException {
    return objectMapper.writeValueAsString(request);
  }
}
