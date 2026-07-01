package com.mystreet.mystreet_api.dto;

public class LoginResponse {

    private String token;
    private String refreshToken;
    private String name;
    private String email;
    private String role;

    public LoginResponse(String token, String refreshToken, String name, String email, String role) {
        this.token = token;
        this.refreshToken = refreshToken;
        this.name = name;
        this.email = email;
        this.role = role;
    }

    public String getToken() { return token; }
    public String getRefreshToken() { return refreshToken; }
    public String getName() { return name; }
    public String getEmail() { return email; }
    public String getRole() { return role; }
}