
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();

app.use(express.json());

// Путь к JSON-файлу
const FILE_PATH = path.join(__dirname, "cars.json");

// Чтение автомобилей
function getCars() {
    const data = fs.readFileSync(FILE_PATH, "utf-8");
    return JSON.parse(data);
}

// Сохранение автомобилей
function saveCars(cars) {
    fs.writeFileSync(
        FILE_PATH,
        JSON.stringify(cars, null, 4),
        "utf-8"
    );
}

// ==================================
// 1. CREATE - POST
// ==================================

app.post("/api/cars", (req, res) => {
    try {
        const cars = getCars();

        const newCar = req.body;

        if (!newCar.listingId || !newCar.price) {
            return res.status(400).json({
                message: "listingId va price majburiy!"
            });
        }

        const exists = cars.some(
            car => String(car.listingId) === String(newCar.listingId)
        );

        if (exists) {
            return res.status(409).json({
                message: "Bu mashina allaqachon mavjud!"
            });
        }

        cars.push(newCar);
        saveCars(cars);

        res.status(201).json({
            message: "Mashina muvaffaqiyatli qo'shildi",
            data: newCar
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Server xatosi"
        });
    }
});

// ==================================
// 2. READ - GET ALL
// ==================================

app.get("/api/cars", (req, res) => {
    try {
        const cars = getCars();
        res.json(cars);
    } catch (error) {
        res.status(500).json({ message: "Server xatosi" });
    }
});

// ==================================
// 3. READ - GET ONE
// ==================================

app.get("/api/cars/:id", (req, res) => {
    try {
        const cars = getCars();
        const searchId = String(req.params.id).trim();

        console.log("Qidirilayotgan ID:", searchId);
        console.log("JSON dagi ID lar:", cars.map(car => car.listingId));

        const car = cars.find(
            item => String(item.listingId).trim() === searchId
        );

        if (!car) {
            return res.status(404).json({
                message: "Mashina topilmadi",
                searchedId: searchId,
                totalCars: cars.length
            });
        }

        res.json(car);

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Server xatosi" });
    }
});

// ==================================
// 4. UPDATE - PUT
// ==================================

app.put("/api/cars/:id", (req, res) => {
    try {
        const cars = getCars();

        const index = cars.findIndex(
            item => String(item.id) === req.params.id
        );

        if (index === -1) {
            return res.status(404).json({
                message: "Mashina topilmadi"
            });
        }

        cars[index] = {
            ...cars[index],
            ...req.body,
            id: cars[index].id
        };

        saveCars(cars);

        res.json({
            message: "Mashina yangilandi",
            data: cars[index]
        });

    } catch (error) {
        res.status(500).json({ message: "Server xatosi" });
    }
});

// ==================================
// 5. DELETE
// ==================================

app.delete("/api/cars/:id", (req, res) => {
    try {
        const cars = getCars();

        const index = cars.findIndex(
            item => String(item.id) === req.params.id
        );

        if (index === -1) {
            return res.status(404).json({
                message: "Mashina topilmadi"
            });
        }

        const deletedCar = cars.splice(index, 1)[0];

        saveCars(cars);

        res.json({
            message: "Mashina o'chirildi",
            data: deletedCar
        });

    } catch (error) {
        res.status(500).json({ message: "Server xatosi" });
    }
});

// SERVER
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server ${PORT}-portda ishlayapti`);
});
function getCars() {
    const data = fs.readFileSync(FILE_PATH, "utf-8");
    const parsed = JSON.parse(data);

    // Agar JSON bitta object bo'lsa, arrayga aylantiramiz
    return Array.isArray(parsed) ? parsed : [parsed];
}
