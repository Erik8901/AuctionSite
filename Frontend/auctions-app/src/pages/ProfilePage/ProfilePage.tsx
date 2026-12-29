
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";


import "./ProfilePage.css";


function ProfilePage() {

    useEffect(() => {
        const token = localStorage.getItem("token");

        if (!token) {
            console.error("No authentication token found.");
            return;
        }

        try {
            const base64Url = token.split(".")[1];

            if (!base64Url) {
                throw new Error("Invalid JWT token.");
            }

            const base64 = base64Url
                .replace(/-/g, "+")
                .replace(/_/g, "/");

            const jsonPayload = decodeURIComponent(
                atob(base64)
                    .split("")
                    .map((c) =>
                        "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2)
                    )
                    .join("")
            );

            const user = JSON.parse(jsonPayload);

            const email =
                user["http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress"];

            if (!email) {
                throw new Error("Email claim not found in JWT.");
            }

            console.log("Logged-in user email Profile Page:", email);


        } catch (error) {
            console.error("Failed to decode user token:", error);
        }
    }, []);



    return (
        <div className="profile-page-container">
            <h3>Profile Page</h3>
        </div>
    );
}

export default ProfilePage;
