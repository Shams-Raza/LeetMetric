document.addEventListener("DOMContentLoaded", function () {

    const searchBtn = document.getElementById("search-btn");
    const userInput = document.getElementById("user-input");
    const themeToggle = document.getElementById("theme-toggle");

    const easyLabel = document.getElementById("easy-label");
    const mediumLabel = document.getElementById("medium-label");
    const hardLabel = document.getElementById("hard-label");

    const easyCircle = document.querySelector(".easy-progress");
    const mediumCircle = document.querySelector(".medium-progress");
    const hardCircle = document.querySelector(".hard-progress");

    const avatar = document.getElementById("user-avatar");
    const userName = document.getElementById("user-name");
    const ranking = document.getElementById("user-ranking");
    const totalSolvedText = document.getElementById("total-solved");

    const errorMsg = document.getElementById("error-msg");
    const dashboard = document.querySelector(".dashboard");

    // Initially hidden
    dashboard.classList.add("hidden");

    // Dark Mode
    themeToggle.addEventListener("click", () => {
        document.body.classList.toggle("dark-mode");
    });

    // Enter key support
    userInput.addEventListener("keypress", function (e) {
        if (e.key === "Enter") {
            searchBtn.click();
        }
    });

    // Search click
    searchBtn.addEventListener("click", function () {
        const username = userInput.value.trim();

        if (!username) {
            errorMsg.textContent = "Please enter a username";
            dashboard.classList.add("hidden");
            return;
        }

        fetchLeetCodeData(username);
    });

    async function fetchLeetCodeData(username) {

        searchBtn.textContent = "Loading...";
        searchBtn.disabled = true;
        errorMsg.textContent = "";
        dashboard.classList.add("hidden");

        try {
            const query = `
            query getUser($username: String!) {
              matchedUser(username: $username) {
                username
                profile {
                  userAvatar
                  ranking
                }
                submitStatsGlobal {
                  acSubmissionNum {
                    difficulty
                    count
                  }
                }
              }
            }
            `;

            const response = await fetch(
                "https://corsproxy.io/?https://leetcode.com/graphql/",
                {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        query,
                        variables: { username }
                    })
                }
            );

            const result = await response.json();

            if (!result.data || !result.data.matchedUser) {
                throw new Error("User not found");
            }

            const user = result.data.matchedUser;
            const stats = user.submitStatsGlobal.acSubmissionNum;

            let easy = 0, medium = 0, hard = 0;

            stats.forEach(item => {
                if (item.difficulty === "Easy") easy = item.count;
                if (item.difficulty === "Medium") medium = item.count;
                if (item.difficulty === "Hard") hard = item.count;
            });

            // Update profile
            avatar.src = user.profile.userAvatar;
            userName.textContent = user.username;
            ranking.textContent = "Ranking: " + user.profile.ranking;
            totalSolvedText.textContent =
                "Total Solved: " + (easy + medium + hard);

            // Update progress circles
            updateCircle(easyCircle, easy, 929, easyLabel);
            updateCircle(mediumCircle, medium, 2019, mediumLabel);
            updateCircle(hardCircle, hard, 912, hardLabel);

            dashboard.classList.remove("hidden");

        } catch (error) {
            errorMsg.textContent = "User not found or API blocked";
            dashboard.classList.add("hidden");
        }

        searchBtn.textContent = "Search";
        searchBtn.disabled = false;
    }

    function updateCircle(circle, solved, total, label) {
        const percent = ((solved / total) * 100).toFixed(1);

        circle.style.background =
            `conic-gradient(currentColor ${percent}%, #e2e8f0 ${percent}%)`;

        label.textContent = solved;
    }

});