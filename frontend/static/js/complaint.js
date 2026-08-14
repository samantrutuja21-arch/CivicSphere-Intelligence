document.addEventListener("DOMContentLoaded", () => {

    const complaintForm = document.getElementById("complaintForm");
    const complaintsList = document.getElementById("complaintsList");
    const emptyState = document.getElementById("emptyState");
    const statusFilter = document.getElementById("statusFilter");

    const totalComplaints = document.getElementById("totalComplaints");
    const pendingComplaints = document.getElementById("pendingComplaints");
    const resolvedComplaints = document.getElementById("resolvedComplaints");
    const rejectedComplaints = document.getElementById("rejectedComplaints");

    const pagination = document.getElementById("pagination");

    const formMessage = document.getElementById("formMessage");
    const submitButton = document.getElementById("submitComplaintBtn");
    const submitText = document.getElementById("submitText");

    let allComplaints = [];
    let currentPage = 1;
    const complaintsPerPage = 3;

    


    /* =========================================================
       AUTHENTICATION
    ========================================================= */

    function getToken() {

        return (
            localStorage.getItem("access_token") ||
            localStorage.getItem("token") ||
            localStorage.getItem("accessToken") ||
            ""
        );

    }


    function getHeaders() {

        const headers = {
            "Content-Type": "application/json"
        };

        const token = getToken();

        if (token) {
            headers["Authorization"] = `Bearer ${token}`;
        }

        return headers;

    }


    /* =========================================================
       LOAD MY COMPLAINTS
       ACTUAL BACKEND ROUTE:
       GET /complaints/my-complaints
    ========================================================= */

    async function loadComplaints() {

        complaintsList.innerHTML = `
            <div class="loading-state">
                Loading complaints...
            </div>
        `;

        try {

            const response = await fetch(
                "/complaints/my-complaints",
                {
                    method: "GET",
                    headers: getHeaders()
                }
            );


            if (!response.ok) {

                const errorData =
                    await response.json().catch(() => ({}));

                throw new Error(
                    errorData.detail ||
                    `Unable to load complaints (${response.status})`
                );

            }


            const data = await response.json();


            if (Array.isArray(data)) {

                allComplaints = data;

            } else {

                allComplaints = [];

            }


            updateSummary();

            applyFilter();

        }

        catch (error) {

            console.error(
                "Complaint loading error:",
                error
            );


            complaintsList.innerHTML = `
                <div class="loading-state">
                    Unable to load complaints.
                    <br>
                    <small>${escapeHtml(error.message)}</small>
                </div>
            `;

        }

    }


    /* =========================================================
       SUMMARY COUNTS
    ========================================================= */

    function updateSummary() {

        totalComplaints.textContent =
            allComplaints.length;


        pendingComplaints.textContent =
            allComplaints.filter(
                complaint =>
                    normalizeStatus(complaint.status) === "pending"
            ).length;


        resolvedComplaints.textContent =
            allComplaints.filter(
                complaint =>
                    normalizeStatus(complaint.status) === "resolved"
            ).length;


        rejectedComplaints.textContent =
            allComplaints.filter(
                complaint =>
                    normalizeStatus(complaint.status) === "rejected"
            ).length;

    }


    /* =========================================================
       STATUS NORMALIZATION
    ========================================================= */

    function normalizeStatus(status) {

        if (!status) {
            return "";
        }

        return String(status)
            .trim()
            .toLowerCase()
            .replace("_", " ");

    }


    /* =========================================================
       FILTER
    ========================================================= */

    function applyFilter() {

        const selectedStatus =
            statusFilter.value;


        let filteredComplaints =
            [...allComplaints];


        if (
            selectedStatus &&
            selectedStatus !== "all"
        ) {

            filteredComplaints =
                filteredComplaints.filter(
                    complaint =>
                        normalizeStatus(
                            complaint.status
                        ) ===
                        normalizeStatus(
                            selectedStatus
                        )
                );

        }


        currentPage = 1;

        renderComplaints(
            filteredComplaints
        );

    }


    /* =========================================================
       RENDER COMPLAINTS
    ========================================================= */

    function renderComplaints(complaints) {

        if (
            !complaints ||
            complaints.length === 0
        ) {

            complaintsList.innerHTML = "";

            emptyState.style.display =
                "block";

            pagination.innerHTML = "";

            return;

        }


        emptyState.style.display =
            "none";


        const totalPages =
            Math.ceil(
                complaints.length /
                complaintsPerPage
            );


        const start =
            (currentPage - 1) *
            complaintsPerPage;


        const end =
            start +
            complaintsPerPage;


        const pageComplaints =
            complaints.slice(
                start,
                end
            );


        complaintsList.innerHTML =
            pageComplaints
                .map(createComplaintCard)
                .join("");


        renderPagination(
            totalPages,
            complaints
        );

    }


    /* =========================================================
       COMPLAINT CARD
    ========================================================= */

    function createComplaintCard(complaint) {

        const title =
            complaint.title ||
            "Untitled Complaint";


        const description =
            complaint.description ||
            "No description available.";


        const ticket =
            complaint.ticket_number ||
            "N/A";


        const status =
            complaint.status ||
            "Pending";


        const category =
            complaint.category ||
            "General";


        const priority =
            complaint.priority ||
            "Medium";


        const location =
            complaint.location ||
            "Not specified";


        const createdAt =
            complaint.created_at ||
            "";


        const statusClass =
            getStatusClass(status);


        const icon =
            getComplaintIcon(category);


        return `

            <div class="complaint-item">

                <div class="complaint-icon ${statusClass}">
                    ${icon}
                </div>


                <div class="complaint-content">

                    <div class="complaint-top">

                        <div>

                            <h3>
                                ${escapeHtml(title)}
                            </h3>

                            <div class="ticket-number">
                                ${escapeHtml(ticket)}
                            </div>

                        </div>


                        <span class="status-badge ${statusClass}">
                            ${escapeHtml(status)}
                        </span>

                    </div>


                    <p class="complaint-description">
                        ${escapeHtml(description)}
                    </p>


                    <div class="complaint-meta">

                        <span class="meta-tag category-tag">
                            ${escapeHtml(category)}
                        </span>


                        <span class="meta-tag priority-tag">
                            ${escapeHtml(priority)}
                        </span>


                        <span class="meta-tag location-tag">
                            📍 ${escapeHtml(location)}
                        </span>

                    </div>

                </div>


                <div class="complaint-date">

                    📅

                    <span>
                        ${formatDate(createdAt)}
                    </span>

                </div>

            </div>

        `;

    }


    /* =========================================================
       STATUS CLASS
    ========================================================= */

    function getStatusClass(status) {

        const value =
            normalizeStatus(status);


        if (value === "resolved") {
            return "resolved";
        }


        if (value === "rejected") {
            return "rejected";
        }


        if (value === "in progress") {
            return "in-progress";
        }


        return "pending";

    }


    /* =========================================================
       CATEGORY ICON
    ========================================================= */

    function getComplaintIcon(category) {

        const value =
            normalizeStatus(category);


        if (value.includes("water")) {
            return "💧";
        }


        if (
            value.includes("road") ||
            value.includes("traffic")
        ) {
            return "🛣️";
        }


        if (
            value.includes("light") ||
            value.includes("electric")
        ) {
            return "💡";
        }


        if (
            value.includes("garbage") ||
            value.includes("waste")
        ) {
            return "🗑️";
        }


        if (
            value.includes("drain") ||
            value.includes("sewer")
        ) {
            return "🚰";
        }


        return "📄";

    }


    /* =========================================================
       DATE
    ========================================================= */

    function formatDate(dateValue) {

        if (!dateValue) {
            return "Date unavailable";
        }


        const date =
            new Date(dateValue);


        if (isNaN(date.getTime())) {
            return dateValue;
        }


        return date.toLocaleDateString(
            "en-IN",
            {
                day: "2-digit",
                month: "short",
                year: "numeric"
            }
        );

    }


    /* =========================================================
       PAGINATION
    ========================================================= */

    function renderPagination(
        totalPages,
        complaints
    ) {

        pagination.innerHTML = "";


        if (totalPages <= 1) {
            return;
        }


        const previous =
            document.createElement("button");


        previous.className =
            "page-btn";


        previous.textContent =
            "‹";


        previous.disabled =
            currentPage === 1;


        previous.onclick = () => {

            if (currentPage > 1) {

                currentPage--;

                renderComplaints(
                    complaints
                );

            }

        };


        pagination.appendChild(
            previous
        );


        for (
            let page = 1;
            page <= totalPages;
            page++
        ) {

            const button =
                document.createElement(
                    "button"
                );


            button.className =
                "page-btn";


            button.textContent =
                page;


            if (page === currentPage) {

                button.classList.add(
                    "active"
                );

            }


            button.onclick = () => {

                currentPage = page;

                renderComplaints(
                    complaints
                );

            };


            pagination.appendChild(
                button
            );

        }


        const next =
            document.createElement("button");


        next.className =
            "page-btn";


        next.textContent =
            "›";


        next.disabled =
            currentPage === totalPages;


        next.onclick = () => {

            if (
                currentPage <
                totalPages
            ) {

                currentPage++;

                renderComplaints(
                    complaints
                );

            }

        };


        pagination.appendChild(
            next
        );

    }


    /* =========================================================
       MESSAGE
    ========================================================= */

    function showMessage(
        message,
        type
    ) {

        if (!formMessage) {
            return;
        }


        formMessage.style.display =
            "block";


        formMessage.className =
            `form-message ${type}`;


        formMessage.textContent =
            message;


        setTimeout(() => {

            formMessage.style.display =
                "none";

        }, 5000);

    }


    /* =========================================================
       ESCAPE HTML
    ========================================================= */

    function escapeHtml(value) {

        const div =
            document.createElement("div");


        div.textContent =
            value;


        return div.innerHTML;

    }


    /* =========================================================
       FILTER EVENT
    ========================================================= */

    if (statusFilter) {

        statusFilter.addEventListener(
            "change",
            applyFilter
        );

    }


    /* =========================================================
       INITIAL LOAD
    ========================================================= */

    loadComplaints();

});