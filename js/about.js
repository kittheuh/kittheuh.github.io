'use strict';
(() => {
    const artistToCredits = {
        "olliedid_that": "https://guns.lol/olliedid_that",
        "tallcakes": "https://tallcakes.neocities.org/",
        "blah.bleh": "https://blahblehsblog.blogspot.com",
        ".kanakoketsukane": "https://artfight.net/~LightningTheWolf",
        "isolectric": "https://x.com/silverusessai",
        "oayx_": "https://oayx.carrd.co",
        "neetmoth": "https://artfight.net/~neetmoth",
        "ExonAuto": "https://exonauto.me/",
        "rashh": "https://artfight.net/~Xx_noellecarbdoard",
        "TheMultiX PGDM": "https://vgen.co/TheMultiX_PGDM",
        "NeoValente": "https://ko-fi.com/neovalente",
    };

    function heightToImperial(height) {
        if (isNaN(height)) height = parseInt(height);
        if (isNaN(height) || height < 0) return "N/A";

        let feet = Math.floor(height / 12);
        let inches = height % 12;

        if (inches > 0) return `${feet}' ${inches}"`;
        return `${feet}'`;
    }

    function heightToMetric(height) {
        if (isNaN(height)) height = parseInt(height);
        if (isNaN(height) || height < 0) return "N/A";

        height *= 2.54
        return `${Math.round(height)}cm`;
    }

    function openImageFullView(img) {
        window.open(img.src, "_blank");
    }

    function createOCImageTag(url, alt, credit, creditLink, descriptor) {
        let i = document.createElement("img");
        i.addEventListener("click", () => openImageFullView(i));
        i.src = "img/ocs/" + (url.startsWith("icon_") ? "icons/" : "sprites/") + url;
        i.loading = "lazy";
        i.alt = alt;
        i.title = alt;

        if (credit != null || descriptor != null) {
            let divElement = document.createElement("div");
            divElement.classList.add("credit");
            divElement.append(i);

            if (credit != null) {
                let creditElement = document.createElement("p")
                if (creditLink == null) creditLink = artistToCredits[credit]; // internal list
                if (creditLink != null) credit = `<a href="${creditLink}" target="_blank">${credit}</a>`

                creditElement.innerHTML = `Credit: ${credit}`;
                divElement.append(creditElement);
            }

            if (descriptor != null) {
                let descElement = document.createElement("p")
                descElement.style = "font-size: small;font-style: italic;"
                descElement.innerHTML = descriptor;
                divElement.append(descElement);
            }

            return divElement;
        }

        return i;
    }

    function displayCharacterEntry(dataSrc) {
        const dialog = document.querySelector("dialog");
        if (!dialog) return;
        dialog.style.setProperty("--dialog-border-color", "var(--forecast-teritary)");

        let charStatus = dialog.querySelector(".character-status");
        let charInfo = dialog.querySelector(".character-info");

        if (dataSrc == null) {
            charStatus.innerText = "Sorry! There is nothing to display about this character."
            charStatus.style.display = null;
            charInfo.style.display = "none";
            dialog.showModal();
            return;
        }

        // dont refetch
        if (dialog.getAttribute("data-src") === dataSrc) {
            charStatus.style.display = "none";
            charInfo.style.display = null;
            dialog.showModal();
            return;
        }

        charStatus.innerText = "Loading...";
        charStatus.style.display = null;
        charInfo.style.display = "none";
        dialog.showModal();

        fetch(`data/${dataSrc}.json`).then(response => response.ok ? response.json() : null).then(data => {
            dialog.setAttribute("data-src", dataSrc);
            dialog.querySelector("#ci-profile").innerText = data.profile.label;
            dialog.querySelector("#ci-species").innerText = data.profile.species;
            dialog.querySelector("#ci-job").innerText = data.profile.occupation;
            dialog.querySelector("#ci-bio").innerHTML = data.general.bio.replaceAll("\n", "<br>");

            let ciName = dialog.querySelector("#ci-name");
            if (data.af_link) {
                ciName.classList.add("artfight");
                ciName.innerHTML = `<a href="${data.af_link}" target="_blank">${data.name}</a>`;
            } else {
                ciName.classList.remove("artfight");
                ciName.innerText = data.name;
            }

            let ciHeight = dialog.querySelector("#ci-height");
            ciHeight.setAttribute("ci-height", data.profile.height);
            ciHeight.innerText = heightToImperial(data.profile.height);

            let ciPrns = dialog.querySelector("#ci-prns");
            if (data.profile.pronouns) ciPrns.innerText = "(" + data.profile.pronouns + ")";
            else ciPrns.innerText = null;

            let imgContainer = dialog.querySelector("#ci-images");
            imgContainer.replaceChildren();
            if (typeof data.general.img === "string") {
                imgContainer.appendChild(createOCImageTag(data.general.img, data.general.img_alt, data.artist, null, data.general.bio_alt));
            } else if (typeof data.general.img === "object") {
                for (let img of Object.values(data.general.img)) {
                    imgContainer.appendChild(createOCImageTag(img.url, img.alt, img.credit, img.credit_link, img.desc));
                }
            }
            imgContainer.scrollTo({top: 0, behavior: "instant"});
            if (data.general.color) dialog.style.setProperty("--dialog-border-color", `#${data.general.color}`);

            charStatus.style.display = "none";
            charInfo.style.display = null;
        }).catch(error => {
            charStatus.innerText = "Sorry! There was an error getting the information on this character.";
            charStatus.style.display = null;
            charInfo.style.display = "none";
            console.error(error);
        });
    }

    document.addEventListener("DOMContentLoaded", () => {
        let params = new URLSearchParams(window.location.search);
        if (params.get("char") != null) {
            displayCharacterEntry(params.get("char"));
        }

        const characters = document.querySelectorAll(".icon-grid-gallery section a");
        for (const char of characters) {
            char.addEventListener("click", e => {
                if (char.hasAttribute("target")) return; // custom page

                let dataSource = null;
                if (char.hasAttribute("character")) dataSource = char.getAttribute("character");

                e.preventDefault();
                let url = new URL(window.location.href)
                params = new URLSearchParams(window.location.search);
                params.set("char", dataSource);
                url.search = params;
                window.history.replaceState(null, "", url);
                displayCharacterEntry(dataSource);
            });
        }

        let dialog = document.querySelector("dialog");
        dialog.addEventListener("click", e => {
            let rect = dialog.getBoundingClientRect();

            let xTest = rect.x <= e.clientX && rect.x+rect.width >= e.clientX;
            let yTest = rect.y <= e.clientY && rect.y+rect.height >= e.clientY;
            if (xTest && yTest) return;
            dialog.close();
        });
        dialog.addEventListener("close", () => {
            let url = new URL(window.location.href)
            let params = new URLSearchParams(window.location.search);
            params.delete("char");
            url.search = params;
            window.history.replaceState(null, "", url);
        });

        document.querySelector("#ci-height").addEventListener("click", e => {
            let target = e.target;
            if (target.innerText.endsWith("cm")) target.innerText = heightToImperial(target.getAttribute("ci-height"));
            else target.innerText = heightToMetric(target.getAttribute("ci-height"));
        });
    })
})();
