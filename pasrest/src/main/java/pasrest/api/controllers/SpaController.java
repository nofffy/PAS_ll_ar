package pasrest.api.controllers;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

@Controller
public class SpaController {

    @GetMapping({
            "/",
            "/users",
            "/users/new",
            "/users/{id}/edit",
            "/users/{id}",
            "/plants",
            "/plants/new",
            "/rents",
            "/rents/new"
    })
    public String forwardToSpa() {
        return "forward:/index.html";
    }
}
