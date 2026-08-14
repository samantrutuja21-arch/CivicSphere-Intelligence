document.addEventListener("DOMContentLoaded", function () {

    loadDashboardData();

});


async function loadDashboardData() {

    try {

        const response = await fetch("/dashboard/citizen");

        if (!response.ok) {

            throw new Error("Failed to load dashboard data");

        }

        const data = await response.json();


        // ==========================
        // STATISTICS
        // ==========================

        const totalElement =
            document.getElementById("totalComplaints");

        const pendingElement =
            document.getElementById("pendingComplaints");

        const progressElement =
            document.getElementById("inProgressComplaints");

        const resolvedElement =
            document.getElementById("resolvedComplaints");


        if (totalElement) {
            totalElement.textContent =
                data.total_complaints;
        }

        if (pendingElement) {
            pendingElement.textContent =
                data.pending;
        }

        if (progressElement) {
            progressElement.textContent =
                data.in_progress;
        }

        if (resolvedElement) {
            resolvedElement.textContent =
                data.resolved;
        }


        // ==========================
        // STATUS OVERVIEW
        // ==========================

        updateStatusOverview(
            data.total_complaints,
            data.pending,
            data.in_progress,
            data.resolved
        );


    } catch (error) {

        console.error(
            "Dashboard loading error:",
            error
        );

    }

}


function updateStatusOverview(
    total,
    pending,
    inProgress,
    resolved
) {

    // Prevent division by zero
    if (total === 0) {

        setProgress(
            "pendingBar",
            "pendingLabel",
            0
        );

        setProgress(
            "progressBar",
            "progressLabel",
            0
        );

        setProgress(
            "resolvedBar",
            "resolvedLabel",
            0
        );

        return;
    }


    const pendingPercentage =
        (pending / total) * 100;

    const progressPercentage =
        (inProgress / total) * 100;

    const resolvedPercentage =
        (resolved / total) * 100;


    setProgress(
        "pendingBar",
        "pendingLabel",
        pendingPercentage,
        pending
    );

    setProgress(
        "progressBar",
        "progressLabel",
        progressPercentage,
        inProgress
    );

    setProgress(
        "resolvedBar",
        "resolvedLabel",
        resolvedPercentage,
        resolved
    );

}


function setProgress(
    barId,
    labelId,
    percentage,
    count = 0
) {

    const bar =
        document.getElementById(barId);

    const label =
        document.getElementById(labelId);


    if (bar) {

        bar.style.width =
            percentage + "%";

    }


    if (label) {

        label.textContent =
            count;

    }

}