import express from "express";
import spotifyController from "../controllers/spotify.controller.js";

const router = express.Router();

router.post("/tracks", spotifyController.searchTracks);
router.post("/albums", spotifyController.searchAlbums);
router.post("/artists", spotifyController.searchArtists);
router.post("/playlists", spotifyController.searchPlaylists);

export default router;
