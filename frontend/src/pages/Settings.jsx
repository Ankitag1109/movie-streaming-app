import React, { useState, useContext, useEffect } from "react";
import {
  Container,
  Paper,
  Typography,
  Box,
  Divider,
  Switch,
  Button,
  TextField,
  Avatar,
  FormControlLabel,
  FormGroup,
  Alert,
  Snackbar,
  Fade,
  Tabs,
  Tab,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
} from "@mui/material";
import {
  Settings as SettingsIcon,
  Person as PersonIcon,
  Security as SecurityIcon,
  Palette as PaletteIcon,
  CloudUpload as CloudIcon,
  Refresh as RefreshIcon,
  Save as SaveIcon,
  DarkMode as DarkModeIcon,
  LightMode as LightModeIcon,
} from "@mui/icons-material";
import { AuthContext } from "../context/AuthContext";
import { useThemeMode } from "../context/ThemeContext";
import "./Settings.css";

const Settings = () => {
  const { user } = useContext(AuthContext);
  const { mode, setTheme } = useThemeMode();
  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState({
    open: false,
    message: "",
    severity: "success",
  });

  const loadSavedSettings = () => {
    try {
      const savedSettings = localStorage.getItem("userSettings");
      if (savedSettings) {
        return JSON.parse(savedSettings);
      }
    } catch (error) {
      console.error("Error loading saved settings:", error);
    }
    return null;
  };

  const savedSettings = loadSavedSettings();

  const [profile, setProfile] = useState({
    name: savedSettings?.profile?.name || user?.name || "Mayuresh Gaikwad",
    email:
      savedSettings?.profile?.email ||
      user?.email ||
      "mayureshgaikwad01@gmail.com",
    bio: savedSettings?.profile?.bio || "Movie enthusiast and film critic",
    location: savedSettings?.profile?.location || "New York, USA",
    website: savedSettings?.profile?.website || "https://moviehub.com/mayu",
  });

  const [privacy, setPrivacy] = useState({
    profileVisibility: savedSettings?.privacy?.profileVisibility || "public",
    showActivity:
      savedSettings?.privacy?.showActivity !== undefined
        ? savedSettings.privacy.showActivity
        : true,
    showWatchlist:
      savedSettings?.privacy?.showWatchlist !== undefined
        ? savedSettings.privacy.showWatchlist
        : true,
    showRatings:
      savedSettings?.privacy?.showRatings !== undefined
        ? savedSettings.privacy.showRatings
        : true,
    allowMessages:
      savedSettings?.privacy?.allowMessages !== undefined
        ? savedSettings.privacy.allowMessages
        : true,
    dataSharing:
      savedSettings?.privacy?.dataSharing !== undefined
        ? savedSettings.privacy.dataSharing
        : false,
    personalizedAds:
      savedSettings?.privacy?.personalizedAds !== undefined
        ? savedSettings.privacy.personalizedAds
        : true,
  });

  const [display, setDisplay] = useState({
    theme: mode,
    language: savedSettings?.display?.language || "en",
    fontSize: savedSettings?.display?.fontSize || "medium",
    density: savedSettings?.display?.density || "comfortable",
    autoPlayTrailers:
      savedSettings?.display?.autoPlayTrailers !== undefined
        ? savedSettings.display.autoPlayTrailers
        : true,
    showSubtitles:
      savedSettings?.display?.showSubtitles !== undefined
        ? savedSettings.display.showSubtitles
        : true,
    subtitleLanguage: savedSettings?.display?.subtitleLanguage || "en",
    videoQuality: savedSettings?.display?.videoQuality || "hd",
  });

  useEffect(() => {
    setDisplay((prev) => ({ ...prev, theme: mode }));
  }, [mode]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleProfileChange = (field, value) => {
    setProfile((prev) => ({ ...prev, [field]: value }));
  };

  const handlePrivacyChange = (field, value) => {
    setPrivacy((prev) => ({ ...prev, [field]: value }));
  };

  const handleDisplayChange = (field, value) => {
    const newDisplay = { ...display, [field]: value };
    setDisplay(newDisplay);

    if (field === "theme" && value !== mode) {
      setTheme(value);

      const event = new CustomEvent("themeChanged", { detail: value });
      window.dispatchEvent(event);

      showSnackbar(
        `Theme changed to ${value === "dark" ? "Dark" : "Light"} Mode`,
        "info",
      );
    }

    if (field === "theme") {
      const settingsToSave = {
        profile,
        privacy,
        display: newDisplay,
      };
      localStorage.setItem("userSettings", JSON.stringify(settingsToSave));
    }
  };

  const handleSaveSettings = () => {
    const settingsToSave = {
      profile,
      privacy,
      display,
    };

    localStorage.setItem("userSettings", JSON.stringify(settingsToSave));

    if (display.theme !== mode) {
      setTheme(display.theme);
    }

    showSnackbar("Settings saved successfully!", "success");
  };

  const handleResetSettings = () => {
    if (window.confirm("Reset all settings to default?")) {
      setProfile({
        name: user?.name || "Mayuresh Gaikwad",
        email: user?.email || "mayureshgaikwad01@gmail.com",
        bio: "Movie enthusiast and film critic",
        location: "New York, USA",
        website: "https://moviehub.com/mayu",
      });
      setPrivacy({
        profileVisibility: "public",
        showActivity: true,
        showWatchlist: true,
        showRatings: true,
        allowMessages: true,
        dataSharing: false,
        personalizedAds: true,
      });
      setDisplay({
        theme: "light",
        language: "en",
        fontSize: "medium",
        density: "comfortable",
        autoPlayTrailers: true,
        showSubtitles: true,
        subtitleLanguage: "en",
        videoQuality: "hd",
      });

      setTheme("light");

      const event = new CustomEvent("themeChanged", { detail: "light" });
      window.dispatchEvent(event);

      localStorage.removeItem("userSettings");

      showSnackbar("Settings reset to default!", "info");
    }
  };

  const showSnackbar = (message, severity = "success") => {
    setSnackbar({ open: true, message, severity });
  };

  const handleCloseSnackbar = () => {
    setSnackbar({ ...snackbar, open: false });
  };

  const tabs = [
    { label: "Profile", icon: <PersonIcon /> },
    { label: "Privacy", icon: <SecurityIcon /> },
    { label: "Display", icon: <PaletteIcon /> },
  ];
  const renderProfileContent = () => (
    <>
      <Typography variant="h5" className="card-section-title">
        <PersonIcon /> Profile Settings
      </Typography>
      <Typography className="card-section-subtitle">
        Manage your personal information
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box sx={{ display: "flex", gap: 2 }}>
          <TextField
            fullWidth
            label="Full Name"
            value={profile.name}
            onChange={(e) => handleProfileChange("name", e.target.value)}
            variant="outlined"
            helperText="Your display name"
          />
          <TextField
            fullWidth
            label="Email"
            value={profile.email}
            onChange={(e) => handleProfileChange("email", e.target.value)}
            variant="outlined"
            type="email"
            helperText="Your contact email"
          />
        </Box>

        <TextField
          fullWidth
          label="Bio"
          value={profile.bio}
          onChange={(e) => handleProfileChange("bio", e.target.value)}
          variant="outlined"
          multiline
          rows={3}
          helperText="Tell us about yourself"
        />

        <Box sx={{ display: "flex", gap: 2 }}>
          <TextField
            fullWidth
            label="Location"
            value={profile.location}
            onChange={(e) => handleProfileChange("location", e.target.value)}
            variant="outlined"
          />
          <TextField
            fullWidth
            label="Website"
            value={profile.website}
            onChange={(e) => handleProfileChange("website", e.target.value)}
            variant="outlined"
          />
        </Box>

        <Box className="avatar-upload-section">
          <Typography variant="subtitle2" gutterBottom>
            Profile Picture
          </Typography>
          <Box className="avatar-upload-container">
            <Avatar className="profile-avatar">{profile.name.charAt(0)}</Avatar>
            <Box className="upload-button-container">
              <Button
                variant="outlined"
                component="label"
                startIcon={<CloudIcon />}
              >
                Upload New Photo
                <input type="file" hidden accept="image/*" />
              </Button>
              <Typography variant="caption" color="text.secondary">
                Recommended: Square JPG, PNG at least 400x400 pixels
              </Typography>
            </Box>
          </Box>
        </Box>
      </Box>
    </>
  );

  const renderPrivacyContent = () => (
    <>
      <Typography variant="h5" className="card-section-title">
        <SecurityIcon /> Privacy Settings
      </Typography>
      <Typography className="card-section-subtitle">
        Control your privacy and data sharing preferences
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <FormControl fullWidth>
          <InputLabel>Profile Visibility</InputLabel>
          <Select
            value={privacy.profileVisibility}
            onChange={(e) =>
              handlePrivacyChange("profileVisibility", e.target.value)
            }
            label="Profile Visibility"
          >
            <MenuItem value="public">Public (Everyone)</MenuItem>
            <MenuItem value="friends">Friends Only</MenuItem>
            <MenuItem value="private">Private (Only Me)</MenuItem>
          </Select>
        </FormControl>

        <FormGroup>
          <FormControlLabel
            control={
              <Switch
                checked={privacy.showActivity}
                onChange={(e) =>
                  handlePrivacyChange("showActivity", e.target.checked)
                }
                color="primary"
              />
            }
            label="Show My Activity"
          />

          <FormControlLabel
            control={
              <Switch
                checked={privacy.showWatchlist}
                onChange={(e) =>
                  handlePrivacyChange("showWatchlist", e.target.checked)
                }
                color="primary"
              />
            }
            label="Show My Watchlist"
          />

          <FormControlLabel
            control={
              <Switch
                checked={privacy.showRatings}
                onChange={(e) =>
                  handlePrivacyChange("showRatings", e.target.checked)
                }
                color="primary"
              />
            }
            label="Show My Ratings"
          />

          <FormControlLabel
            control={
              <Switch
                checked={privacy.allowMessages}
                onChange={(e) =>
                  handlePrivacyChange("allowMessages", e.target.checked)
                }
                color="primary"
              />
            }
            label="Allow Direct Messages"
          />

          <FormControlLabel
            control={
              <Switch
                checked={privacy.dataSharing}
                onChange={(e) =>
                  handlePrivacyChange("dataSharing", e.target.checked)
                }
                color="primary"
              />
            }
            label="Data Sharing for Research"
          />

          <FormControlLabel
            control={
              <Switch
                checked={privacy.personalizedAds}
                onChange={(e) =>
                  handlePrivacyChange("personalizedAds", e.target.checked)
                }
                color="primary"
              />
            }
            label="Personalized Ads"
          />
        </FormGroup>
      </Box>
    </>
  );

  const renderDisplayContent = () => (
    <>
      <Typography variant="h5" className="card-section-title">
        <PaletteIcon /> Display Settings
      </Typography>
      <Typography className="card-section-subtitle">
        Customize your viewing experience
      </Typography>

      <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <Box sx={{ display: "flex", gap: 2 }}>
          <FormControl fullWidth>
            <InputLabel>Theme</InputLabel>
            <Select
              value={display.theme}
              onChange={(e) => handleDisplayChange("theme", e.target.value)}
              label="Theme"
            >
              <MenuItem value="light">
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <LightModeIcon sx={{ mr: 1 }} /> Light
                </Box>
              </MenuItem>
              <MenuItem value="dark">
                <Box sx={{ display: "flex", alignItems: "center" }}>
                  <DarkModeIcon sx={{ mr: 1 }} /> Dark
                </Box>
              </MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Language</InputLabel>
            <Select
              value={display.language}
              onChange={(e) => handleDisplayChange("language", e.target.value)}
              label="Language"
            >
              <MenuItem value="en">English</MenuItem>
              <MenuItem value="es">Spanish</MenuItem>
              <MenuItem value="fr">French</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Box sx={{ display: "flex", gap: 2 }}>
          <FormControl fullWidth>
            <InputLabel>Font Size</InputLabel>
            <Select
              value={display.fontSize}
              onChange={(e) => handleDisplayChange("fontSize", e.target.value)}
              label="Font Size"
            >
              <MenuItem value="small">Small</MenuItem>
              <MenuItem value="medium">Medium</MenuItem>
              <MenuItem value="large">Large</MenuItem>
            </Select>
          </FormControl>

          <FormControl fullWidth>
            <InputLabel>Density</InputLabel>
            <Select
              value={display.density}
              onChange={(e) => handleDisplayChange("density", e.target.value)}
              label="Density"
            >
              <MenuItem value="compact">Compact</MenuItem>
              <MenuItem value="comfortable">Comfortable</MenuItem>
              <MenuItem value="spacious">Spacious</MenuItem>
            </Select>
          </FormControl>
        </Box>

        <Divider sx={{ my: 2 }} />

        <Typography variant="h6" gutterBottom>
          Video & Playback
        </Typography>

        <Box sx={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <FormGroup>
            <FormControlLabel
              control={
                <Switch
                  checked={display.autoPlayTrailers}
                  onChange={(e) =>
                    handleDisplayChange("autoPlayTrailers", e.target.checked)
                  }
                  color="primary"
                />
              }
              label="Auto-play Trailers"
            />

            <FormControlLabel
              control={
                <Switch
                  checked={display.showSubtitles}
                  onChange={(e) =>
                    handleDisplayChange("showSubtitles", e.target.checked)
                  }
                  color="primary"
                />
              }
              label="Show Subtitles"
            />
          </FormGroup>

          <Box sx={{ display: "flex", gap: 2 }}>
            <FormControl fullWidth>
              <InputLabel>Subtitle Language</InputLabel>
              <Select
                value={display.subtitleLanguage}
                onChange={(e) =>
                  handleDisplayChange("subtitleLanguage", e.target.value)
                }
                label="Subtitle Language"
              >
                <MenuItem value="en">English</MenuItem>
                <MenuItem value="es">Spanish</MenuItem>
                <MenuItem value="fr">French</MenuItem>
              </Select>
            </FormControl>

            <FormControl fullWidth>
              <InputLabel>Video Quality</InputLabel>
              <Select
                value={display.videoQuality}
                onChange={(e) =>
                  handleDisplayChange("videoQuality", e.target.value)
                }
                label="Video Quality"
              >
                <MenuItem value="auto">Auto</MenuItem>
                <MenuItem value="sd">SD (480p)</MenuItem>
                <MenuItem value="hd">HD (720p)</MenuItem>
                <MenuItem value="fullhd">Full HD (1080p)</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </Box>
      </Box>
    </>
  );

  return (
    <div className="settings-page" data-theme={mode}>
      <div className="animated-bg-elements">
        <div className="bg-circle circle-1"></div>
        <div className="bg-circle circle-2"></div>
        <div className="bg-circle circle-3"></div>
      </div>

      <Container maxWidth="xl" className="neu-main-content">
        <Fade in={true} timeout={800}>
          <Paper className="neu-settings-header" elevation={0}>
            <Box className="settings-header-content">
              <Box>
                <Typography variant="h4" className="settings-title">
                  <SettingsIcon className="title-icon" />
                  Settings
                </Typography>
                <Typography className="settings-subtitle">
                  Manage your account preferences and settings
                </Typography>
              </Box>
            </Box>
          </Paper>
        </Fade>

        <Fade in={true} timeout={800}>
          <Paper className="neu-tabs-card" elevation={0}>
            <Box className="card-interior-layout">
              {/* LEFT SIDEBAR */}
              <Box className="card-sidebar">
                <Box className="profile-header-container">
                  <Avatar className="profile-avatar">
                    {user?.name?.charAt(0) || "M"}
                  </Avatar>
                  <Typography className="profile-name">
                    {user?.name || "Mayuresh Gaikwad"}
                  </Typography>
                  <Typography className="profile-email">
                    {user?.email || "mayureshgaikwad01@gmail.com"}
                  </Typography>
                  <span className="member-badge">Member</span>
                </Box>

                <Box className="card-tabs-container">
                  <Tabs
                    orientation="vertical"
                    value={activeTab}
                    onChange={handleTabChange}
                    className="card-settings-tabs"
                  >
                    {tabs.map((tab, index) => (
                      <Tab
                        key={index}
                        icon={tab.icon}
                        iconPosition="start"
                        label={tab.label}
                        className="card-settings-tab"
                      />
                    ))}
                  </Tabs>

                  <Box className="card-tabs-footer">
                    <Button
                      variant="outlined"
                      startIcon={<RefreshIcon />}
                      onClick={handleResetSettings}
                      fullWidth
                    >
                      Reset All
                    </Button>
                    <Button
                      variant="contained"
                      startIcon={<SaveIcon />}
                      onClick={handleSaveSettings}
                      fullWidth
                      sx={{
                        background:
                          "linear-gradient(135deg, #667eea 0%, #764ba2 100%)",
                        "&:hover": {
                          background:
                            "linear-gradient(135deg, #5a67d8 0%, #6d3b9c 100%)",
                          transform: "translateY(-2px)",
                          boxShadow: "0 8px 20px rgba(102, 126, 234, 0.3)",
                        },
                      }}
                    >
                      Save Changes
                    </Button>
                  </Box>
                </Box>
              </Box>

              {/* RIGHT CONTENT AREA */}
              <Box className="card-content-area">
                {activeTab === 0 && renderProfileContent()}
                {activeTab === 1 && renderPrivacyContent()}
                {activeTab === 2 && renderDisplayContent()}
              </Box>
            </Box>
          </Paper>
        </Fade>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={handleCloseSnackbar}
          anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
        >
          <Alert
            onClose={handleCloseSnackbar}
            severity={snackbar.severity}
            variant="filled"
            sx={{ width: "100%" }}
          >
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Container>
    </div>
  );
};

export default Settings;
