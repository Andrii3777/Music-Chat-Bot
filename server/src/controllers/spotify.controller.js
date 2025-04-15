import spotifyService from "../services/spotify.service.js";
import Response from "../utils/response.js";

class SpotifyController {
  async searchTracks(req, res, next) {
    try {
      const { names, limit } = req.body;

      if (!names || !Array.isArray(names)) {
        throw { status: 400, message: "Array of track names is required" };
      }

      const tracks = await spotifyService.searchTracks(names, limit);

      res
        .status(200)
        .json(Response.success(200, "Tracks retrieved successfully", tracks));
    } catch (err) {
      next(err);
    }
  }

  async searchAlbums(req, res, next) {
    try {
      const { names, limit } = req.body;

      if (!names || !Array.isArray(names)) {
        throw { status: 400, message: "Array of album names is required" };
      }

      const albums = await spotifyService.searchAlbums(names, limit);

      res
        .status(200)
        .json(Response.success(200, "Albums retrieved successfully", albums));
    } catch (err) {
      next(err);
    }
  }

  async searchArtists(req, res, next) {
    try {
      const { names, limit } = req.body;

      if (!names || !Array.isArray(names)) {
        throw { status: 400, message: "Array of artist names is required" };
      }

      const artists = await spotifyService.searchArtists(names, limit);

      res
        .status(200)
        .json(Response.success(200, "Artists retrieved successfully", artists));
    } catch (err) {
      next(err);
    }
  }

  async searchPlaylists(req, res, next) {
    try {
      const { names, limit } = req.body;

      if (!names || !Array.isArray(names)) {
        throw { status: 400, message: "Array of playlist names is required" };
      }

      const playlists = await spotifyService.searchPlaylists(names, limit);

      res
        .status(200)
        .json(
          Response.success(200, "Playlists retrieved successfully", playlists),
        );
    } catch (err) {
      next(err);
    }
  }
}

export default new SpotifyController();
