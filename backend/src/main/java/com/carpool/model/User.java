package com.carpool.model;

public record User(long id, String name, String email, String phone, String passwordHash) {}
