"use client";
import React from "react";
import { useState } from "react";
import { useNavigate, Link as RouterLink } from "react-router-dom";
import AppBar from "@mui/material/AppBar";
import Box from "@mui/material/Box";
import Toolbar from "@mui/material/Toolbar";
import IconButton from "@mui/material/IconButton";
import Typography from "@mui/material/Typography";
import Menu from "@mui/material/Menu";
import MenuIcon from "@mui/icons-material/Menu";
import Container from "@mui/material/Container";
import Button from "@mui/material/Button";
import MenuItem from "@mui/material/MenuItem";
import { useTheme } from "@mui/material/styles";
import Avatar from "@mui/material/Avatar";
import { FiHome, FiBookOpen, FiUsers, FiCalendar, FiInfo } from "react-icons/fi";
import MedicalServicesIcon from '@mui/icons-material/MedicalServices';
import LoginIcon from '@mui/icons-material/Login';
import { Menu as LucideMenu, X, User } from 'lucide-react';

const pages = [
  { label: "Accueil", icon: <FiHome /> },
  { label: "Nos services", icon: <FiBookOpen /> },
  { label: "Équipe médicale", icon: <FiUsers /> },
  { label: "Prendre rendez-vous", icon: <FiCalendar /> },
  { label: "Contact", icon: <FiInfo /> },
];

function Navbar({ scrolled, user, onLogout }) {
  const [anchorElNav, setAnchorElNav] = useState(null);
  const [anchorElUser, setAnchorElUser] = useState(null);
  const theme = useTheme();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleOpenNavMenu = (event) => {
    setAnchorElNav(event.currentTarget);
  };

  const handleOpenUserMenu = (event) => {
    setAnchorElUser(event.currentTarget);
  };

  const handleCloseNavMenu = () => {
    setAnchorElNav(null);
  };

  const handleCloseUserMenu = () => {
    setAnchorElUser(null);
  };

  const handleLogout = () => {
    handleCloseUserMenu();
    onLogout();
    navigate("/");
  };

  const scrollToSection = (sectionId) => {
    const section = document.getElementById(sectionId);
    if (section) {
      section.scrollIntoView({ behavior: "smooth" });
    }
    handleCloseNavMenu();
  };

  const navigateToDashboard = () => {
    handleCloseUserMenu();
    if (user) {
      navigate(`/${user.role}`);
    }
  };

  const navItems = [
    { name: 'Accueil', href: '#accueil', active: true },
    { name: 'Services', href: '#services', active: false },
    { name: 'Équipe', href: '#equipe', active: false },
    { name: 'À propos', href: '#apropos', active: false },
    { name: 'Contact', href: '#contact', active: false },
  ];

  return (
    <AppBar
      position="fixed"
      sx={{
        backgroundColor: "#9e9e9e",
        boxShadow: "0 2px 8px rgba(0,0,0,0.07)",
        borderRadius: "0 0 16px 16px",
        py: 1,
        px: 0,
      }}
    >
      <Container maxWidth="xl">
        <Toolbar disableGutters>
          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              mr: 2,
            }}
          >
            <MedicalServicesIcon sx={{ fontSize: 40, color: "rgb(63, 81, 181)", mr: 1 }} />
            <Typography
              variant="h5"
              noWrap
              sx={{
                fontWeight: 700,
                color: "rgb(63, 81, 181)",
                letterSpacing: ".1rem",
                fontFamily: "Poppins",
              }}
            >
              CabinetPro
            </Typography>
          </Box>

          <Box sx={{ flexGrow: 1, display: { xs: "flex", md: "none" } }}>
            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleOpenNavMenu}
              color={scrolled ? "primary" : "inherit"}
            >
              <MenuIcon
                sx={{ color: scrolled ? theme.palette.primary.main : "white" }}
              />
            </IconButton>
            <Menu
              id="menu-appbar"
              anchorEl={anchorElNav}
              anchorOrigin={{
                vertical: "bottom",
                horizontal: "left",
              }}
              keepMounted
              transformOrigin={{
                vertical: "top",
                horizontal: "left",
              }}
              open={Boolean(anchorElNav)}
              onClose={handleCloseNavMenu}
              sx={{
                display: { xs: "block", md: "none" },
                borderRadius: 3,
                boxShadow: "0 8px 32px 0 rgba(63,81,181,0.18)",
                mt: 1,
                minWidth: 220,
                background: "linear-gradient(120deg, #e3f2fd 0%, #e0f7fa 100%)",
                p: 1,
              }}
              PaperProps={{
                sx: {
                  borderRadius: 3,
                  background: "linear-gradient(120deg, #e3f2fd 0%, #e0f7fa 100%)",
                  boxShadow: "0 8px 32px 0 rgba(63,81,181,0.18)",
                  p: 1,
                }
              }}
            >
              {pages.map(({ label, icon }) => (
                <MenuItem
                  key={label}
                  onClick={() => scrollToSection(label.toLowerCase().replace(/\s/g, "-"))}
                  sx={{
                    borderRadius: 2,
                    my: 1,
                    px: 2.5,
                    py: 1.5,
                    transition: "background 0.2s, transform 0.2s",
                    "&:hover": {
                      background: "linear-gradient(90deg, #42a5f5 0%, #26c6da 100%)",
                      color: "#fff",
                      transform: "scale(1.04)",
                      boxShadow: "0 2px 12px 0 rgba(63,81,181,0.10)",
                    },
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", width: "100%" }}>
                    {React.cloneElement(icon, { style: { color: "#1976d2", fontSize: 22, marginRight: 12 } })}
                    <Typography
                      textAlign="center"
                      sx={{
                        ml: 1,
                        color: "rgb(55 65 81 / var(--tw-text-opacity, 1))",
                        fontWeight: 600,
                        fontFamily: "Poppins",
                        fontSize: "1.08rem",
                        letterSpacing: ".02em",
                        flex: 1,
                        transition: "color 0.2s",
                      }}
                    >
                      {label}
                    </Typography>
                  </Box>
                </MenuItem>
              ))}
            </Menu>
          </Box>

          <Box
            component={RouterLink}
            to="/"
            sx={{
              display: { xs: "flex", md: "none" },
              mr: 1,
              flexGrow: 1,
            }}
          ></Box>
          <Typography
            variant="h5"
            noWrap
            component={RouterLink}
            to="/"
            sx={{
              mr: 2,
              display: { xs: "flex", md: "none" },
              flexGrow: 1,
              fontFamily: "Poppins",
              fontWeight: 700,
              letterSpacing: ".1rem",
              color: scrolled ? theme.palette.primary.main : "white",
              textDecoration: "none",
            }}
          >
            SmartClass
          </Typography>

          <Box sx={{ flexGrow: 1, display: { xs: "none", md: "flex" }, justifyContent: "center" }}>
            {pages.map(({ label, icon }) => (
              <Button
                key={label}
                onClick={() => scrollToSection(label.toLowerCase().replace(/\s/g, "-"))}
                startIcon={React.cloneElement(icon, { style: { color: "rgb(63, 81, 181)" } })}
                sx={{
                  my: 2,
                  mx: 1,
                  color: "rgb(55 65 81 / var(--tw-text-opacity, 1))",
                  display: "flex",
                  fontWeight: 500,
                  fontSize: "1rem",
                  "&:hover": {
                    backgroundColor: "rgba(66, 103, 178, 0.08)",
                  },
                }}
              >
                {label}
              </Button>
            ))}
          </Box>

          <Box sx={{ flexGrow: 0 }}>
            {user ? (
              <>
                <IconButton
                  onClick={handleOpenUserMenu}
                  sx={{
                    p: 0,
                    transition: "box-shadow 0.3s cubic-bezier(.4,2,.6,1), transform 0.2s cubic-bezier(.4,2,.6,1)",
                    boxShadow: "0 2px 8px 0 rgba(63,81,181,0.10)",
                    "&:hover": {
                      boxShadow: "0 6px 24px 0 rgba(63,81,181,0.18), 0 1.5px 8px 0 rgba(0,0,0,0.10)",
                      transform: "scale(1.08) rotate(-2deg)",
                      background: "linear-gradient(90deg, #3f51b5 0%, #00bcd4 100%)",
                    },
                  }}
                >
                  <Avatar
                    alt={user.name}
                    src={user.avatar || "/placeholder.svg?height=40&width=40"}
                    sx={{
                      bgcolor: theme.palette.primary.main,
                      border: "2px solid",
                      borderColor: scrolled
                        ? theme.palette.primary.main
                        : "white",
                      transition: "border-color 0.3s cubic-bezier(.4,2,.6,1), box-shadow 0.3s cubic-bezier(.4,2,.6,1)",
                      boxShadow: "0 2px 8px 0 rgba(63,81,181,0.10)",
                      "&:hover": {
                        borderColor: "#00bcd4",
                        boxShadow: "0 8px 32px 0 rgba(0,188,212,0.18)",
                      },
                    }}
                  />
                </IconButton>
                <Menu
                  sx={{
                    mt: "45px",
                    "& .MuiPaper-root": {
                      borderRadius: 3,
                      boxShadow: "0 8px 32px 0 rgba(63,81,181,0.18)",
                      transition: "box-shadow 0.3s cubic-bezier(.4,2,.6,1)",
                    },
                  }}
                  id="menu-appbar"
                  anchorEl={anchorElUser}
                  anchorOrigin={{
                    vertical: "top",
                    horizontal: "right",
                  }}
                  keepMounted
                  transformOrigin={{
                    vertical: "top",
                    horizontal: "right",
                  }}
                  open={Boolean(anchorElUser)}
                  onClose={handleCloseUserMenu}
                >
                  <MenuItem
                    onClick={navigateToDashboard}
                    sx={{
                      transition: "background 0.2s cubic-bezier(.4,2,.6,1), color 0.2s cubic-bezier(.4,2,.6,1)",
                      borderRadius: 2,
                      "&:hover": {
                        background: "linear-gradient(90deg, #3f51b5 0%, #00bcd4 100%)",
                        color: "#fff",
                        fontWeight: 600,
                        transform: "scale(1.04)",
                      },
                    }}
                  >
                    <Typography textAlign="center">Dashboard</Typography>
                  </MenuItem>
                  <MenuItem
                    onClick={handleLogout}
                    sx={{
                      transition: "background 0.2s cubic-bezier(.4,2,.6,1), color 0.2s cubic-bezier(.4,2,.6,1)",
                      borderRadius: 2,
                      "&:hover": {
                        background: "linear-gradient(90deg, #e53935 0%, #e35d5b 100%)",
                        color: "#fff",
                        fontWeight: 600,
                        transform: "scale(1.04)",
                      },
                    }}
                  >
                    <Typography textAlign="center">Logout</Typography>
                  </MenuItem>
                </Menu>
              </>
            ) : (
              <Button
                component={RouterLink}
                to="/login"
                variant="contained"
                color="primary"
                startIcon={<LoginIcon />}
                sx={{
                  borderRadius: "30px",
                  px: 4,
                  py: 1.2,
                  fontWeight: 600,
                  boxShadow: 3,
                  fontSize: "1rem",
                  textTransform: "none",
                  backgroundColor: "rgb(63, 81, 181)",
                  '&:hover': {
                    backgroundColor: "rgba(63, 81, 181, 0.85)",
                  },
                }}
              >
                Connexion
              </Button>
            )}
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
}

export default Navbar;
