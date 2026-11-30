package pasweb.controllers;

import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseBody;
import pasweb.DTOs.PlantDTO;
import pasweb.rest.PlantApi;

import java.util.List;

@Controller
@RequestMapping("/listAllPlants")
public class ListAllPlants {
    private final PlantApi plantApi;

    public ListAllPlants(PlantApi plantApi) {
        this.plantApi = plantApi;
    }

    @GetMapping
    public String listPlants(Model model) {
        model.addAttribute("plants", plantApi.getAllPlants());
        return "listAllPlants";
    }

    @GetMapping("/filter")
    @ResponseBody
    public List<PlantDTO> filterPlants(@RequestParam(value = "name", required = false) String name) {
        return plantApi.getPlantsByName(name);
    }
}
