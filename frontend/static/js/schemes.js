let schemesData = [];

let editingSchemeId = null;


/* =========================================================
   AUTH HEADERS
========================================================= */

function getAuthHeaders() {

    const token =
        localStorage.getItem("access_token") ||
        localStorage.getItem("token");

    const headers = {
        "Content-Type": "application/json"
    };

    if (token) {
        headers["Authorization"] =
            `Bearer ${token}`;
    }

    return headers;
}


/* =========================================================
   LOAD SCHEMES
========================================================= */

async function loadSchemes() {

    const grid =
        document.getElementById("schemesGrid");

    try {

        const response =
            await fetch(
                "/schemes/",
                {
                    method: "GET",
                    headers: getAuthHeaders()
                }
            );


        if (!response.ok) {

            const error =
                await response.json()
                    .catch(() => ({}));

            throw new Error(
                error.detail ||
                `Server error: ${response.status}`
            );

        }


        schemesData =
            await response.json();


        updateStatistics();

        populateCategoryFilter();

        renderSchemes(
            schemesData
        );

    }

    catch (error) {

        console.error(
            "Scheme loading error:",
            error
        );

        grid.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">
                    ⚠️
                </div>

                <h3>
                    Unable to load schemes
                </h3>

                <p>
                    ${error.message}
                </p>

            </div>

        `;

    }

}


/* =========================================================
   STATISTICS
========================================================= */

function updateStatistics() {

    document.getElementById(
        "totalSchemes"
    ).textContent =
        schemesData.length;


    const categories =
        new Set(
            schemesData
                .map(
                    scheme =>
                        scheme.category
                )
                .filter(Boolean)
        );


    document.getElementById(
        "totalCategories"
    ).textContent =
        categories.size;


    document.getElementById(
        "lastUpdated"
    ).textContent =
        "Today";
}


/* =========================================================
   CATEGORY FILTER
========================================================= */

function populateCategoryFilter() {

    const select =
        document.getElementById(
            "categoryFilter"
        );


    const currentValue =
        select.value;


    const categories =
        [
            ...new Set(
                schemesData
                    .map(
                        scheme =>
                            scheme.category
                    )
                    .filter(Boolean)
            )
        ]
        .sort();


    select.innerHTML = `

        <option value="all">
            All Categories
        </option>

    `;


    categories.forEach(
        category => {

            const option =
                document.createElement(
                    "option"
                );

            option.value =
                category;

            option.textContent =
                category;

            select.appendChild(
                option
            );

        }
    );


    if (
        categories.includes(
            currentValue
        )
    ) {

        select.value =
            currentValue;

    }

}


/* =========================================================
   RENDER SCHEMES
========================================================= */

function renderSchemes(data) {

    const grid =
        document.getElementById(
            "schemesGrid"
        );


    if (!data.length) {

        grid.innerHTML = `

            <div class="empty-state">

                <div class="empty-icon">
                    🏛️
                </div>

                <h3>
                    No schemes found
                </h3>

                <p>
                    Try changing your search or category filter.
                </p>

            </div>

        `;

        return;

    }


    grid.innerHTML = "";


    data.forEach(
        scheme => {

            const card =
                document.createElement(
                    "article"
                );

            card.className =
                "scheme-card";


            const category =
                scheme.category ||
                "General";


            const description =
                scheme.description ||
                "No description available.";


            card.innerHTML = `

                <div class="scheme-top">

                    <div>

                        <span class="scheme-category">
                            ${escapeHtml(category)}
                        </span>

                        <h3>
                            ${escapeHtml(
                                scheme.scheme_name
                            )}
                        </h3>

                    </div>

                    <div class="scheme-icon">
                        🏛️
                    </div>

                </div>


                <p class="scheme-description">
                    ${escapeHtml(
                        truncateText(
                            description,
                            145
                        )
                    )}
                </p>


                <div class="scheme-actions">

                    <button
                        onclick="viewScheme(${scheme.scheme_id})"
                    >
                        👁 View
                    </button>

                    <button
                        class="edit-btn"
                        onclick="openEditModal(${scheme.scheme_id})"
                    >
                        ✏ Edit
                    </button>

                    <button
                        class="delete-btn"
                        onclick="deleteScheme(${scheme.scheme_id})"
                    >
                        🗑 Delete
                    </button>

                </div>

            `;


            grid.appendChild(
                card
            );

        }
    );

}


/* =========================================================
   SEARCH + FILTER
========================================================= */

function filterSchemes() {

    const search =
        document.getElementById(
            "searchInput"
        )
        .value
        .toLowerCase()
        .trim();


    const category =
        document.getElementById(
            "categoryFilter"
        ).value;


    const filtered =
        schemesData.filter(
            scheme => {

                const searchableText = (

                    (scheme.scheme_name || "") +
                    " " +
                    (scheme.category || "") +
                    " " +
                    (scheme.description || "") +
                    " " +
                    (scheme.eligibility || "")

                ).toLowerCase();


                const searchMatch =
                    searchableText.includes(
                        search
                    );


                const categoryMatch =
                    category === "all" ||
                    scheme.category === category;


                return (
                    searchMatch &&
                    categoryMatch
                );

            }
        );


    renderSchemes(
        filtered
    );

}


/* =========================================================
   VIEW SCHEME
========================================================= */

function viewScheme(id) {

    const scheme =
        schemesData.find(
            item =>
                item.scheme_id === id
        );


    if (!scheme)
        return;


    document.getElementById(
        "viewSchemeName"
    ).textContent =
        scheme.scheme_name;


    document.getElementById(
        "viewSchemeBody"
    ).innerHTML = `

        <div class="detail-section">

            <h4>
                Category
            </h4>

            <p>
                ${escapeHtml(
                    scheme.category ||
                    "General"
                )}
            </p>

        </div>


        <div class="detail-section">

            <h4>
                Description
            </h4>

            <p>
                ${escapeHtml(
                    scheme.description ||
                    "Not provided."
                )}
            </p>

        </div>


        <div class="detail-section">

            <h4>
                Eligibility
            </h4>

            <p>
                ${escapeHtml(
                    scheme.eligibility ||
                    "Not provided."
                )}
            </p>

        </div>


        <div class="detail-section">

            <h4>
                Benefits
            </h4>

            <p>
                ${escapeHtml(
                    scheme.benefits ||
                    "Not provided."
                )}
            </p>

        </div>


        <div class="detail-section">

            <h4>
                Required Documents
            </h4>

            <p>
                ${escapeHtml(
                    scheme.required_documents ||
                    "Not provided."
                )}
            </p>

        </div>


        <div class="detail-section">

            <h4>
                Official Website
            </h4>

            ${
                scheme.official_link
                ?
                `
                    <a
                        class="official-link"
                        href="${escapeAttribute(
                            scheme.official_link
                        )}"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        Visit Official Website ↗
                    </a>
                `
                :
                `
                    <p>
                        No official link provided.
                    </p>
                `
            }

        </div>

    `;


    document.getElementById(
        "viewModal"
    ).classList.add(
        "show"
    );

}


function closeViewModal() {

    document.getElementById(
        "viewModal"
    ).classList.remove(
        "show"
    );

}


/* =========================================================
   OPEN ADD MODAL
========================================================= */

function openAddModal() {

    editingSchemeId =
        null;


    document.getElementById(
        "formTitle"
    ).textContent =
        "Add Government Scheme";


    document.getElementById(
        "schemeForm"
    ).reset();


    document.getElementById(
        "schemeId"
    ).value =
        "";


    document.getElementById(
        "formModal"
    ).classList.add(
        "show"
    );

}


/* =========================================================
   OPEN EDIT MODAL
========================================================= */

function openEditModal(id) {

    const scheme =
        schemesData.find(
            item =>
                item.scheme_id === id
        );


    if (!scheme)
        return;


    editingSchemeId =
        id;


    document.getElementById(
        "formTitle"
    ).textContent =
        "Edit Government Scheme";


    document.getElementById(
        "schemeId"
    ).value =
        scheme.scheme_id;


    document.getElementById(
        "schemeName"
    ).value =
        scheme.scheme_name || "";


    document.getElementById(
        "schemeCategory"
    ).value =
        scheme.category || "";


    document.getElementById(
        "schemeLink"
    ).value =
        scheme.official_link || "";


    document.getElementById(
        "schemeDescription"
    ).value =
        scheme.description || "";


    document.getElementById(
        "schemeEligibility"
    ).value =
        scheme.eligibility || "";


    document.getElementById(
        "schemeBenefits"
    ).value =
        scheme.benefits || "";


    document.getElementById(
        "schemeDocuments"
    ).value =
        scheme.required_documents || "";


    document.getElementById(
        "formModal"
    ).classList.add(
        "show"
    );

}


/* =========================================================
   CLOSE FORM MODAL
========================================================= */

function closeFormModal() {

    document.getElementById(
        "formModal"
    ).classList.remove(
        "show"
    );

}


/* =========================================================
   SAVE SCHEME
========================================================= */

async function saveScheme(event) {

    event.preventDefault();


    const schemeData = {

        scheme_name:
            document.getElementById(
                "schemeName"
            ).value.trim(),

        category:
            document.getElementById(
                "schemeCategory"
            ).value.trim() || null,

        description:
            document.getElementById(
                "schemeDescription"
            ).value.trim() || null,

        eligibility:
            document.getElementById(
                "schemeEligibility"
            ).value.trim() || null,

        benefits:
            document.getElementById(
                "schemeBenefits"
            ).value.trim() || null,

        required_documents:
            document.getElementById(
                "schemeDocuments"
            ).value.trim() || null,

        official_link:
            document.getElementById(
                "schemeLink"
            ).value.trim() || null

    };


    if (!schemeData.scheme_name) {

        alert(
            "Scheme name is required."
        );

        return;

    }


    const isEdit =
        editingSchemeId !== null;


    const url =
        isEdit
        ?
        `/schemes/${editingSchemeId}`
        :
        "/schemes/";


    const method =
        isEdit
        ?
        "PUT"
        :
        "POST";


    try {

        const response =
            await fetch(
                url,
                {
                    method: method,

                    headers:
                        getAuthHeaders(),

                    body:
                        JSON.stringify(
                            schemeData
                        )
                }
            );


        const result =
            await response.json()
                .catch(
                    () => ({})
                );


        if (!response.ok) {

            alert(
                result.detail ||
                "Unable to save scheme."
            );

            return;

        }


        alert(
            isEdit
            ?
            "Government scheme updated successfully."
            :
            "Government scheme added successfully."
        );


        closeFormModal();


        await loadSchemes();

    }

    catch (error) {

        console.error(
            "Save scheme error:",
            error
        );

        alert(
            "Something went wrong while saving the scheme."
        );

    }

}


/* =========================================================
   DELETE SCHEME
========================================================= */

async function deleteScheme(id) {

    const scheme =
        schemesData.find(
            item =>
                item.scheme_id === id
        );


    if (!scheme)
        return;


    const confirmed =
        confirm(
            `Are you sure you want to delete "${scheme.scheme_name}"?`
        );


    if (!confirmed)
        return;


    try {

        const response =
            await fetch(
                `/schemes/${id}`,
                {
                    method: "DELETE",

                    headers:
                        getAuthHeaders()
                }
            );


        const result =
            await response.json()
                .catch(
                    () => ({})
                );


        if (!response.ok) {

            alert(
                result.detail ||
                "Unable to delete scheme."
            );

            return;

        }


        alert(
            "Government scheme deleted successfully."
        );


        await loadSchemes();

    }

    catch (error) {

        console.error(
            "Delete scheme error:",
            error
        );

        alert(
            "Something went wrong while deleting the scheme."
        );

    }

}


/* =========================================================
   LOGOUT
========================================================= */

function logout() {

    localStorage.removeItem(
        "access_token"
    );

    localStorage.removeItem(
        "token"
    );

    window.location.href =
        "/login";
}


/* =========================================================
   HTML SAFETY
========================================================= */

function escapeHtml(value) {

    if (value === null ||
        value === undefined) {

        return "";

    }


    return String(value)
        .replace(
            /&/g,
            "&amp;"
        )
        .replace(
            /</g,
            "&lt;"
        )
        .replace(
            />/g,
            "&gt;"
        )
        .replace(
            /"/g,
            "&quot;"
        )
        .replace(
            /'/g,
            "&#039;"
        );
}


function escapeAttribute(value) {

    return escapeHtml(
        value
    );
}


function truncateText(
    text,
    maxLength
) {

    if (!text)
        return "";


    if (
        text.length <= maxLength
    ) {

        return text;

    }


    return (
        text.substring(
            0,
            maxLength
        ) +
        "..."
    );

}


/* =========================================================
   EVENT LISTENERS
========================================================= */

document.addEventListener(
    "DOMContentLoaded",
    function () {

        loadSchemes();


        document.getElementById(
            "searchInput"
        ).addEventListener(
            "input",
            filterSchemes
        );


        document.getElementById(
            "categoryFilter"
        ).addEventListener(
            "change",
            filterSchemes
        );


        document.getElementById(
            "schemeForm"
        ).addEventListener(
            "submit",
            saveScheme
        );


        document.getElementById(
            "viewModal"
        ).addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    this
                ) {

                    closeViewModal();

                }

            }
        );


        document.getElementById(
            "formModal"
        ).addEventListener(
            "click",
            function (event) {

                if (
                    event.target ===
                    this
                ) {

                    closeFormModal();

                }

            }
        );

    }
);