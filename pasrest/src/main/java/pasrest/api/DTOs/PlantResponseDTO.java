package pasrest.api.DTOs;

import pasrest.model.PlantTypes.PlantType;

public class PlantResponseDTO {
    private String id;
    private String name;
    private String color;
    private Double cost;
    private PlantType type;
    private Boolean rentHistory;

    private String favouriteFood;
    private Integer leafSize;
    private Boolean spiky;

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getColor() {
        return color;
    }

    public void setColor(String color) {
        this.color = color;
    }

    public Double getCost() {
        return cost;
    }

    public void setCost(Double cost) {
        this.cost = cost;
    }

    public PlantType getType() {
        return type;
    }

    public void setType(PlantType type) {
        this.type = type;
    }

    public String getFavouriteFood() {
        return favouriteFood;
    }

    public void setFavouriteFood(String favouriteFood) {
        this.favouriteFood = favouriteFood;
    }

    public Integer getLeafSize() {
        return leafSize;
    }

    public void setLeafSize(Integer leafSize) {
        this.leafSize = leafSize;
    }

    public Boolean getSpiky() {
        return spiky;
    }

    public void setSpiky(Boolean spiky) {
        this.spiky = spiky;
    }

    public Boolean getRentHistory() {
        return rentHistory;
    }

    public void setRentHistory(Boolean rentHistory) {
        this.rentHistory = rentHistory;
    }
}
