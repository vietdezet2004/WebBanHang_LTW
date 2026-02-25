package com.organica.payload;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.organica.entities.User;
import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;

import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserDto {
    private int userId;
    private String name;
    private String email;
    @JsonProperty(access = JsonProperty.Access.WRITE_ONLY)
    private String password;
    private String contact;
    private Date date;
    private List<String> roles;

    public UserDto(User user) {
        this.userId = user.getUserid();
        this.name = user.getName();
        this.email = user.getEmail();
        this.contact = user.getContact();
        this.date = user.getDate();
        this.roles = user.getRole().stream()
                .map(r -> r.getRole())
                .collect(Collectors.toList());
    }
}
