import SpotifyWebApi from "spotify-web-api-node";
import env from "../configs/config.js";

class SpotifyService {
  constructor() {
    this.api = new SpotifyWebApi({
      clientId: env.SPOTIFY_CLIENT_ID,
      clientSecret: env.SPOTIFY_CLIENT_SECRET,
    });
    this.tokenExpirationTime = null;
    this.initialize();
  }

  async initialize() {
    await this.requestNewAccessToken();
  }

  async requestNewAccessToken() {
    try {
      const data = await this.api.clientCredentialsGrant();
      this.api.setAccessToken(data.body.access_token);
      this.tokenExpirationTime =
        Date.now() + (data.body.expires_in * 1000 - 60000);
      console.log("✅ Spotify API authenticated successfully");
    } catch (err) {
      console.error("Error authenticating with Spotify:", err);
      throw { status: 500, message: "Failed to authenticate with Spotify" };
    }
  }

  async ensureValidToken() {
    if (!this.tokenExpirationTime || Date.now() >= this.tokenExpirationTime) {
      await this.requestNewAccessToken();
    }
  }

  async searchTracks(trackNames, limit = 1) {
    try {
      await this.ensureValidToken();
      const results = [];

      for (const name of trackNames) {
        console.log("name: ", name);
        const response = await this.api.searchTracks(name, { limit });

        const tracks = response.body.tracks.items.map((track) => ({
          id: track.id,
          name: track.name,
          artists: track.artists.map((artist) => artist.name),
          album: track.album.name,
          duration_ms: track.duration_ms,
          preview_url: track.preview_url,
          external_url: track.external_urls.spotify,
          image: track.album.images[0]?.url,
          searched_query: name,
        }));
        results.push(...tracks);
      }

      return results;
    } catch (err) {
      console.error("Spotify tracks search error:", err);
      throw { status: 500, message: "Failed to search tracks on Spotify" };
    }
  }

  async searchAlbums(albumNames, limit = 1) {
    try {
      await this.ensureValidToken();
      const results = [];

      for (const name of albumNames) {
        const response = await this.api.searchAlbums(name, { limit });
        const albums = response.body.albums.items.map((album) => ({
          id: album.id,
          name: album.name,
          artists: album.artists.map((artist) => artist.name),
          release_date: album.release_date,
          total_tracks: album.total_tracks,
          external_url: album.external_urls.spotify,
          image: album.images[0]?.url,
          searched_query: name,
        }));
        results.push(...albums);
      }

      return results;
    } catch (err) {
      console.error("Spotify albums search error:", err);
      throw { status: 500, message: "Failed to search albums on Spotify" };
    }
  }

  async searchArtists(artistNames, limit = 1) {
    try {
      await this.ensureValidToken();
      const results = [];

      for (const name of artistNames) {
        const response = await this.api.searchArtists(name, { limit });
        const artists = response.body.artists.items.map((artist) => ({
          id: artist.id,
          name: artist.name,
          genres: artist.genres,
          followers: artist.followers?.total,
          popularity: artist.popularity,
          external_url: artist.external_urls.spotify,
          image: artist.images[0]?.url,
          searched_query: name,
        }));
        results.push(...artists);
      }

      return results;
    } catch (err) {
      console.error("Spotify artists search error:", err);
      throw { status: 500, message: "Failed to search artists on Spotify" };
    }
  }

  async searchPlaylists(playlistNames, limit = 3) {
    try {
      await this.ensureValidToken();
      const results = [];

      for (const name of playlistNames) {
        const response = await this.api.searchPlaylists(name);
        let playlists = response.body.playlists.items
          .filter(Boolean)
          .slice(0, limit);

        playlists = playlists.map((playlist) => ({
          name: playlist.name,
          owner: playlist.owner.display_name,
          tracks_total: playlist.tracks.total,
          external_url: playlist.external_urls.spotify,
          image: playlist.images[0]?.url,
          searched_query: name,
        }));
        results.push(...playlists);
      }

      return results;
    } catch (err) {
      console.error("Spotify playlists search error:", err);
      throw { status: 500, message: "Failed to search playlists on Spotify" };
    }
  }
}

export default new SpotifyService();
