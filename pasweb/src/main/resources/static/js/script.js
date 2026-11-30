document.addEventListener("DOMContentLoaded", () => {
    const criticalForms = document.querySelectorAll("form[data-confirm]");
    criticalForms.forEach(form => {
        form.addEventListener("submit", (event) => {
            const message = form.getAttribute("data-confirm");
            if (!window.confirm(message)) {
                event.preventDefault();
            }
        });
    });

    const newPlantForm = document.getElementById("newplant");
    if (newPlantForm) {
        const nameInput = document.getElementById("name");
        const colorInput = document.getElementById("color");
        const costInput = document.getElementById("cost");

        const nameRegex = /^[A-Za-ząćęłńóśźż0-9\s\-]{2,50}$/;
        const colorRegex = /^[A-Za-ząćęłńóśźż\s]{2,30}$/;
        const costRegex = /^\d+(\.\d{1,2})?$/;

        const setFieldError = (input, errorSpanId, message) => {
            const errorSpan = document.getElementById(errorSpanId);
            if (message) {
                errorSpan.textContent = message;
                input.classList.add("input-error");
                return false;
            } else {
                errorSpan.textContent = "";
                input.classList.remove("input-error");
                return true;
            }
        };

        const validateName = () => {
            const val = nameInput.value.trim();
            if (!val) return setFieldError(nameInput, "err-name", nameInput.dataset.errRequired);
            if (!nameRegex.test(val)) return setFieldError(nameInput, "err-name", nameInput.dataset.errFormat);
            return setFieldError(nameInput, "err-name", "");
        };

        const validateColor = () => {
            const val = colorInput.value.trim();
            if (!val) return setFieldError(colorInput, "err-color", colorInput.dataset.errRequired);
            if (!colorRegex.test(val)) return setFieldError(colorInput, "err-color", colorInput.dataset.errFormat);
            return setFieldError(colorInput, "err-color", "");
        };

        const validateCost = () => {
            const val = costInput.value.trim().replace(",", ".");
            if (!val) return setFieldError(costInput, "err-cost", costInput.dataset.errRequired);
            if (!costRegex.test(val) || parseFloat(val) <= 0) {
                return setFieldError(costInput, "err-cost", costInput.dataset.errFormat);
            }
            return setFieldError(costInput, "err-cost", "");
        };

        nameInput.addEventListener("input", validateName);
        colorInput.addEventListener("input", validateColor);
        costInput.addEventListener("input", validateCost);

        newPlantForm.addEventListener("submit", (event) => {
            const isNameValid = validateName();
            const isColorValid = validateColor();
            const isCostValid = validateCost();

            if (!isNameValid || !isColorValid || !isCostValid) {
                event.preventDefault();
            }
        });
    }

    const searchForm = document.getElementById("plant-search-form");
    if (searchForm) {
        const searchInput = document.getElementById("plant-search-input");
        const tbody = document.getElementById("plants-tbody");
        const apiUrl = searchForm.dataset.apiUrl;
        const emptyMsg = searchForm.dataset.emptyMsg;

        const renderPlantsTable = (plants) => {
            tbody.innerHTML = "";

            if (plants.length === 0) {
                const tr = document.createElement("tr");
                const td = document.createElement("td");
                td.colSpan = 5;
                td.textContent = emptyMsg;
                tr.appendChild(td);
                tbody.appendChild(tr);
                return;
            }

            plants.forEach(plant => {
                const tr = document.createElement("tr");

                const tdId = document.createElement("td");
                tdId.textContent = plant.id;

                const tdName = document.createElement("td");
                tdName.textContent = plant.name;

                const tdColor = document.createElement("td");
                tdColor.textContent = plant.color;

                const tdCost = document.createElement("td");
                tdCost.textContent = plant.cost;

                const tdType = document.createElement("td");
                tdType.textContent = plant.type;

                tr.append(tdId, tdName, tdColor, tdCost, tdType);
                tbody.appendChild(tr);
            });
        };

        searchForm.addEventListener("submit", async (event) => {
            event.preventDefault();

            const query = searchInput.value.trim();
            const url = query
                ? `${apiUrl}?name=${encodeURIComponent(query)}`
                : apiUrl;

            try {
                const response = await fetch(url);
                if (!response.ok) {
                    throw new Error("HTTP error: " + response.status);
                }
                const plants = await response.json();
                renderPlantsTable(plants);
            } catch (error) {
                console.error("Błąd podczas filtrowania roślin:", error);
            }
        });
    }
});