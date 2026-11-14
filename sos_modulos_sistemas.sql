-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: sdb-73.hosting.stackcp.net
-- Tiempo de generación: 09-09-2026 a las 23:58:25
-- Versión del servidor: 10.11.18-MariaDB-log
-- Versión de PHP: 8.3.33

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

--
-- Base de datos: `sistemas_test-35303735e102`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `sos_modulos_sistemas`
--

CREATE TABLE `sos_modulos_sistemas` (
  `id` int(10) NOT NULL,
  `token_modulo` text DEFAULT NULL,
  `modulo` text DEFAULT NULL,
  `orden_listado` int(2) NOT NULL,
  `logo` text NOT NULL,
  `mantenimiento` tinyint(1) DEFAULT NULL,
  `acceso` tinyint(1) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `sos_modulos_sistemas`
--

INSERT INTO `teci_usuarios_catalogo_modulos_acceso` (`modulo`,`inside_abrev`, `mantenimiento`, `modulo_acceso_permitido`) VALUES
('ssic','ssic',0,1),
('descarga_xml','descarga_xml',1,0),
('logistica','logistica',1,0),
('cotizaciones','cotizaciones',0,1),
('gestion_proyectos','gestion_proyectos',0,1),
('ter_asoc','ter_asoc',0,1),
('ter_cli','ter_cli',0,1),
('ter_prv','ter_prv',1,0),
('ter_emp','ter_emp',0,1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `sos_modulos_sistemas`
--
ALTER TABLE `sos_modulos_sistemas`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `sos_modulos_sistemas`
--
ALTER TABLE `sos_modulos_sistemas`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=10;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
