
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import DatePicker from "react-datepicker";
import type { RootState } from "../../store/store";
import { useSelector } from "react-redux";
import { useAppSelector } from "../../hooks";

import "./AddAuctionpage.css";
import "react-datepicker/dist/react-datepicker.css";

function AddAuctionPage() {
	const [title, setTitle] = useState("");
	const [description, setDescription] = useState("");
	const [price, setPrice] = useState("");
	const [startDate, setStartDate] = useState(new Date());
	const [endDate, setEndDate] = useState(new Date());
	const [createdBy, setCreatedBy] = useState("");
	const [image, setImage] = useState<File | null>(null);
	const [selectedCategory, setSelectedCategory] = useState("");
	const [manualCategory, setManualCategory] = useState("");
	const [auctionSuccessfullyCreated, setAuctionSuccessfullyCreated] = useState(false);

	const category = manualCategory || selectedCategory;
	const isOpen = useAppSelector((state) => state.menu.isOpen);
	const navigate = useNavigate();

	const auctions = useSelector(
		(state: RootState) => state.auctions.items
	);

	const categories = [
		...new Set(auctions.map((auction) => auction.category))
	];

	// Extract logged-in user's email from JWT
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

			console.log("Logged-in user email:", email);
			setCreatedBy(email);

		} catch (error) {
			console.error("Failed to decode user token:", error);
		}
	}, []);

	const addNewAuction = async (
		e: React.FormEvent<HTMLFormElement>
	) => {
		e.preventDefault();

		if (!createdBy) {
			console.error("User email is missing. Cannot create auction.");
			return;
		}

		const formData = new FormData();

		formData.append("title", title);
		formData.append("description", description);
		formData.append("category", category);
		formData.append("price", price);
		formData.append("startDate", startDate.toISOString());
		formData.append("endDate", endDate.toISOString());
		formData.append("createdBy", createdBy);

		if (image) {
			formData.append("image", image);
		}

		console.log("Sending createdBy:", formData.get("createdBy"));

		try {
			const response = await fetch(
				"http://localhost:5153/api/auction",
				{
					method: "POST",
					body: formData,
				}
			);

			if (!response.ok) {
				const errorData = await response.text();
				console.error("ERROR:", errorData);
				throw new Error("Failed to create auction");
			}

			await response.json();

			setAuctionSuccessfullyCreated(true);

			setTimeout(() => {
				navigate("/");
			}, 3000);

		} catch (error) {
			console.error("Auction creation failed:", error);
		}
	};

	return (
		<div className="add-auction-container">
			{auctionSuccessfullyCreated ? (
				<div className="success">
					<div className="success-top">
						<span className="success-text">
							Auction{" "}
							<span className="success-text-green">
								Successfully
							</span>{" "}
							Created
						</span>
					</div>
					<span className="success-text">Redirecting...</span>
				</div>
			) : (
				<div className="add-auction-inner-container">
					<form
						onSubmit={addNewAuction}
						className="create-new-auction-form"
					>
						<h1 className="h1-title">Add New Auction</h1>

						<div className="create-new-auction-fields">
							<label>Title</label>
							<input
								value={title}
								onChange={(e) => setTitle(e.target.value)}
								required
							/>

							<label>Select a Category:</label>
							<select
								className="select-category"
								value={selectedCategory}
								onChange={(e) => {
									setSelectedCategory(e.target.value);
									setManualCategory("");
								}}
								disabled={manualCategory !== ""}
							>
								<option value="">All categories</option>

								{categories.map((cat) => (
									<option key={cat} value={cat}>
										{cat}
									</option>
								))}
							</select>

							<label>Or add Category Manually</label>
							<input
								value={manualCategory}
								onChange={(e) =>
									setManualCategory(e.target.value)
								}
								disabled={selectedCategory !== ""}
							/>

							<label>Description</label>
							<input
								value={description}
								onChange={(e) =>
									setDescription(e.target.value)
								}
								required
							/>

							<label>Price</label>
							<input
								type="number"
								value={price}
								onChange={(e) => setPrice(e.target.value)}
								required
							/>

							<label>Image</label>
							<input
								className="input-image"
								type="file"
								accept="image/*"
								onChange={(e) => {
									if (e.target.files?.[0]) {
										setImage(e.target.files[0]);
									}
								}}
							/>

							{!isOpen && (
								<div className="select-date">
									<DatePicker
										selected={startDate}
										onChange={(d: Date | null) => {
											if (d) setStartDate(d);
										}}
									/>

									<DatePicker
										selected={endDate}
										onChange={(d: Date | null) => {
											if (d) setEndDate(d);
										}}
									/>
								</div>
							)}

							<button
								type="submit"
								className="submit-new-auction"
								disabled={!createdBy}
							>
								Add new Auction
							</button>
						</div>
					</form>
				</div>
			)}
		</div>
	);
}

export default AddAuctionPage;
