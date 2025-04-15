/* eslint-disable react/prop-types */

const MusicItem = ({ item, type }) => {
  return (
    <div className="music-item">
      <div className="music-item-image-container">
        <img
          src={item.image || "/images/music_placeholder.png"}
          alt={item.name}
          className="music-item-image"
          onError={(e) => {
            e.target.src = "/images/music_placeholder.png";
          }}
        />
        <div className="music-item-overlay">
          <a
            href={item.external_url}
            target="_blank"
            rel="noopener noreferrer"
            className="music-item-link"
          >
            Open in Spotify
          </a>
        </div>
      </div>
      <div className="music-item-info">
        <h4 className="music-item-title">{item.name}</h4>
        {type === "TRACKS" && (
          <p className="music-item-artist">{item.artists?.join(", ")}</p>
        )}
        {type === "ALBUMS" && (
          <p className="music-item-artist">{item.artists?.join(", ")}</p>
        )}
        {type === "ARTISTS" && <p className="music-item-artist">Artist</p>}
        {type === "PLAYLISTS" && (
          <p className="music-item-artist">By {item.owner || "Unknown"}</p>
        )}
      </div>
    </div>
  );
};

export default MusicItem;
