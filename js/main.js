const CURATED_DESCRIPTIONS = {
    "maromo71.github.io": "Portal pessoal e portfólio open source",
    sispython:
        "LogicKiosk: plataforma gamificada para ensino de lógica e algoritmos em Python (Tauri, Rust & React)",
    treinamento:
        "Material de apoio, apostilas e cadernos práticos para treinamentos em Python",
    eminfojava: "Repositório Java para o 2Eminfo",
    eminfophp: "Exemplos, sessões e atividades de desenvolvimento web em PHP",
    phppdo: "Práticas de CRUD e conexão com banco de dados usando PHP PDO",
    ebookjava:
        "Repositório com códigos do Ebook: Desmistificando Java: Usando na Prática",
    algoritmos:
        "Aulas, desafios, fluxogramas e revisões de Lógica e Programação em Python",
    str_read: "Função segura para manipular entrada via buffer de teclado em C",
};

function initMobileMenu() {
    const menuToggle = document.getElementById("menuToggle");
    const navMenu = document.getElementById("navMenu");
    if (!menuToggle || !navMenu) return;

    const toggleLabel = menuToggle.querySelector(".menu-toggle-label");
    const toggleIcon = menuToggle.querySelector("i");

    function setMenuState(isOpen) {
        navMenu.classList.toggle("active", isOpen);
        menuToggle.setAttribute("aria-expanded", String(isOpen));
        menuToggle.setAttribute(
            "aria-label",
            isOpen ? "Fechar menu de navegação" : "Abrir menu de navegação"
        );
        if (toggleLabel) {
            toggleLabel.textContent = isOpen ? "FECHAR" : "MENU";
        }
        if (toggleIcon) {
            toggleIcon.className = isOpen ? "fas fa-times" : "fas fa-bars";
        }
    }

    menuToggle.addEventListener("click", () => {
        const isOpen = navMenu.classList.contains("active");
        setMenuState(!isOpen);
    });

    navMenu.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
            setMenuState(false);
        });
    });

    document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && navMenu.classList.contains("active")) {
            setMenuState(false);
            menuToggle.focus();
        }
    });

    document.addEventListener("click", (event) => {
        if (
            navMenu.classList.contains("active") &&
            !navMenu.contains(event.target) &&
            !menuToggle.contains(event.target)
        ) {
            setMenuState(false);
        }
    });
}

function createStatBadge(iconClass, count, srLabel, extraClass = "") {
    const stat = document.createElement("span");
    stat.className = extraClass ? `project-stat ${extraClass}` : "project-stat";

    const icon = document.createElement("i");
    icon.className = iconClass;
    icon.setAttribute("aria-hidden", "true");

    const value = document.createElement("span");
    value.textContent = String(count);

    const sr = document.createElement("span");
    sr.className = "sr-only";
    sr.textContent = srLabel;

    stat.append(icon, value, sr);
    return stat;
}

function createProjectItem(project) {
    const listItem = document.createElement("li");

    const link = document.createElement("a");
    link.href = project.html_url;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.className = "project-link";

    const info = document.createElement("div");
    info.className = "project-info";

    const titleRow = document.createElement("div");
    titleRow.className = "project-title-row";

    const name = document.createElement("strong");
    name.className = "project-name";
    name.textContent = project.name;
    titleRow.appendChild(name);

    if (project.language) {
        const lang = document.createElement("span");
        lang.className = "project-lang";
        lang.textContent = project.language;
        titleRow.appendChild(lang);
    }

    const description = document.createElement("span");
    description.className = "project-desc";
    description.textContent =
        project.description ||
        CURATED_DESCRIPTIONS[project.name] ||
        "Repositório educacional no GitHub";

    info.append(titleRow, description);

    const metrics = document.createElement("div");
    metrics.className = "project-metrics";

    if ((project.forks_count ?? 0) > 0) {
        metrics.appendChild(
            createStatBadge("fas fa-code-branch", project.forks_count, " forks")
        );
    }

    metrics.appendChild(
        createStatBadge(
            "fas fa-star",
            project.stargazers_count ?? 0,
            " estrelas",
            "project-stars"
        )
    );

    link.append(info, metrics);
    listItem.appendChild(link);

    return listItem;
}

async function getGitHubProjects(username) {
    const projectsList = document.getElementById("projects");
    if (!projectsList) return;

    try {
        const response = await fetch(
            `https://api.github.com/search/repositories?q=user:${encodeURIComponent(
                username
            )}&sort=stars&order=desc&per_page=6`
        );
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const topProjects = Array.isArray(data.items) ? data.items : [];
        if (topProjects.length === 0) return;

        projectsList.replaceChildren(...topProjects.map(createProjectItem));
    } catch (error) {
        // Mantém a lista pré-renderizada no HTML em caso de limite de taxa ou falha de rede.
        console.warn("Usando lista estática de repositórios populares:", error);
    }
}

document.addEventListener("DOMContentLoaded", () => {
    initMobileMenu();
    getGitHubProjects("maromo71");
});
