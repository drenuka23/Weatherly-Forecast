const API_KEY =
    "YOUR_CURRENT_API_KEY";


const cityInput =
    document.getElementById("city");


// SEARCH CITY USING ENTER KEY

cityInput.addEventListener(

    "keypress",

    function (event) {


        if (

            event.key === "Enter"

        ) {


            getWeather();


        }


    }

);


// GET WEATHER

async function getWeather() {


    const city =

        cityInput.value.trim();


    if (!city) {


        showError(

            "Please enter a city name."

        );


        return;


    }


    showLoading(true);


    clearError();


    try {


        const url =

            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;


        const response =

            await fetch(url);


        if (!response.ok) {


            throw new Error(

                "City not found"

            );


        }


        const data =

            await response.json();


        displayWeather(data);


    }


    catch (error) {


        showError(

            "City not found. Please check the spelling."

        );


    }


    finally {


        showLoading(false);


    }


}


// DISPLAY MAIN WEATHER

function displayWeather(data) {


    document.getElementById(

        "title"

    ).innerText =


        `${data.name}, ${data.sys.country}`;


    document.getElementById(

        "temp"

    ).innerText =


        `${Math.round(data.main.temp)}°C`;


    document.getElementById(

        "feels"

    ).innerText =


        `${Math.round(data.main.feels_like)}°C`;


    document.getElementById(

        "humidity"

    ).innerText =


        `${data.main.humidity}%`;


    document.getElementById(

        "wind"

    ).innerText =


        `${(

            data.wind.speed * 3.6

        ).toFixed(1)} km/h`;


    document.getElementById(

        "pressure"

    ).innerText =


        `${data.main.pressure} hPa`;


    document.getElementById(

        "visibility"

    ).innerText =


        `${(

            data.visibility / 1000

        ).toFixed(1)} km`;


    document.getElementById(

        "degree"

    ).innerText =


        `${data.wind.deg || 0}°`;


    document.getElementById(

        "desc"

    ).innerText =


        capitalize(

            data.weather[0].description

        );


    // DYNAMIC MAIN WEATHER ICON

    const iconCode =

        data.weather[0].icon;


    document.getElementById(

        "weatherIcon"

    ).src =


        `https://openweathermap.org/img/wn/${iconCode}@4x.png`;


    // SUNRISE

    document.getElementById(

        "sunrise"

    ).innerText =


        formatTime(

            data.sys.sunrise

        );


    // SUNSET

    document.getElementById(

        "sunset"

    ).innerText =


        formatTime(

            data.sys.sunset

        );


}


// MAJOR CITIES

const cities = [


    "Mumbai",


    "Delhi",


    "Kolkata",


    "Chennai"


];


cities.forEach(

    city => loadCity(city)

);


// LOAD CITY WEATHER

async function loadCity(city) {


    try {


        const url =

            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;


        const response =

            await fetch(url);


        const data =

            await response.json();


        const cityId =

            city.toLowerCase();


        // TEMPERATURE

        document.getElementById(

            cityId

        ).innerText =


            Math.round(

                data.main.temp

            );


        // HUMIDITY

        document.getElementById(

            cityId + "-h"

        ).innerText =


            data.main.humidity;


        // WIND SPEED

        document.getElementById(

            cityId + "-w"

        ).innerText =


            (

                data.wind.speed * 3.6

            ).toFixed(1);


        // DYNAMIC CITY ICON

        document.getElementById(

            cityId + "-icon"

        ).src =


            `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;


    }


    catch (error) {


        console.log(

            `Unable to load ${city}`

        );


    }


}


// FORMAT TIME

function formatTime(timestamp) {


    const date =

        new Date(

            timestamp * 1000

        );


    return date.toLocaleTimeString(

        [],

        {


            hour: "2-digit",


            minute: "2-digit"


        }

    );


}


// CAPITALIZE TEXT

function capitalize(text) {


    return text.charAt(0)

        .toUpperCase()

        + text.slice(1);


}


// SHOW LOADING

function showLoading(show) {


    document.getElementById(

        "loading"

    ).style.display =


        show

            ? "block"

            : "none";


}


// SHOW ERROR

function showError(message) {


    document.getElementById(

        "error"

    ).innerText =


        message;


}


// CLEAR ERROR

function clearError() {


    document.getElementById(

        "error"

    ).innerText =


        "";


}


// CURRENT DATE

document.getElementById(

    "date"

).innerText =


    new Date().toLocaleDateString(

        "en-IN",

        {


            weekday: "long",


            day: "numeric",


            month: "long",


            year: "numeric"


        }

    );


// DEFAULT CITY

cityInput.value =

    "Pune";


getWeather();