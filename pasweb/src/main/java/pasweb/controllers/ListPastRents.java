package pasweb.controllers;

import org.springframework.security.core.Authentication;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import pasweb.DTOs.ClientDTO;
import pasweb.rest.ClientApi;
import pasweb.rest.RentApi;

@Controller
@RequestMapping("/listPastRents")
public class ListPastRents {
    private final RentApi rentApi;
    private final ClientApi clientApi;

    public ListPastRents(RentApi rentApi, ClientApi clientApi) {
        this.rentApi = rentApi;
        this.clientApi = clientApi;
    }

    @GetMapping
    public String listPastRents(Model model, Authentication authentication) {
        ClientDTO currentClient = clientApi.getClientByLogin(authentication.getName());
        model.addAttribute("rents", rentApi.getUserPastRents(currentClient.getId()));
        return "listPastRents";
    }
}
