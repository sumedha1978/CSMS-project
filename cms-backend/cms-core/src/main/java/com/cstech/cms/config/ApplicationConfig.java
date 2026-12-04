package com.cstech.cms.config;

import com.cstech.cms.entity.Customer;
import com.cstech.cms.entity.User;
import com.cstech.cms.enums.UserStatus;
import com.cstech.cms.repository.CustomerRepository;
import com.cstech.cms.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

@Configuration
@RequiredArgsConstructor
public class ApplicationConfig {

    private final UserRepository userRepository;
    private final CustomerRepository customerRepository;

    //Loads user data from DB
    @Bean(name = "userDetailsService")
    public UserDetailsService userDetailsService() {
        return username -> {
            User user = userRepository.findByEmail(username)
                    .orElseThrow(() -> new UsernameNotFoundException("User not found: " + username));

            return org.springframework.security.core.userdetails.User.builder()
                    .username(user.getEmail())
                    .password(user.getPassword())
                    .roles(user.getRole().name())
                    .disabled(user.getUserStatus() == UserStatus.INACTIVE)
                    .build();
        };
    }

    @Bean(name = "customerDetailsService")
    public UserDetailsService customerDetailsService() {
        return username -> {
            Customer customer = customerRepository.findByEmail(username)
                    .orElseThrow(() -> new UsernameNotFoundException("Customer not found: " + username));

            return org.springframework.security.core.userdetails.User.builder()
                    .username(customer.getEmail())
                    .password(customer.getPassword())
                    .roles("CUSTOMER")
                    .disabled(customer.getStatus() == com.cstech.cms.enums.CustomerStatus.INACTIVE)
                    .build();
        };
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        //Validates credentials
        DaoAuthenticationProvider authProvider=new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService());
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    //Orchestrates authentication
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    //Encrypts & compares passwords
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

}
