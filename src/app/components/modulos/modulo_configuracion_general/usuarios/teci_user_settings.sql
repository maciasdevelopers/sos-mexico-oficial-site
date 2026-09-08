-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: sdb-73.hosting.stackcp.net
-- Tiempo de generación: 08-09-2026 a las 03:15:05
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
-- Estructura de tabla para la tabla `teci_user_settings`
--

CREATE TABLE `teci_user_settings` (
  `id` int(10) NOT NULL,
  `usuario` int(11) NOT NULL,
  `lenguaje` char(2) DEFAULT NULL,
  `privilegio_crear` tinyint(1) NOT NULL,
  `privilegio_editar` tinyint(1) NOT NULL,
  `privilegio_consulta` tinyint(1) NOT NULL,
  `privilegio_elimina` tinyint(1) NOT NULL,
  `privilegio_ver_docs` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `teci_user_settings`
--

INSERT INTO `teci_user_settings` (`id`, `usuario`, `lenguaje`, `privilegio_crear`, `privilegio_editar`, `privilegio_consulta`, `privilegio_elimina`, `privilegio_ver_docs`) VALUES
(1, 1, 'en', 1, 1, 1, 1, 1),
(2, 2, 'es', 1, 1, 1, 1, 1),
(3, 3, 'en', 1, 1, 1, 1, 1),
(4, 4, 'es', 1, 1, 1, 1, 1),
(5, 5, 'es', 0, 1, 0, 0, 0),
(6, 6, 'es', 1, 1, 1, 1, 1),
(7, 7, 'es', 1, 1, 1, 1, 1),
(8, 8, 'es', 1, 1, 1, 1, 1),
(9, 9, 'es', 0, 1, 0, 0, 0),
(10, 10, 'es', 0, 1, 0, 0, 0),
(11, 13, 'es', 1, 1, 1, 1, 1),
(12, 14, 'es', 1, 1, 1, 1, 1),
(13, 15, 'es', 1, 1, 1, 1, 1),
(14, 16, 'es', 1, 1, 1, 1, 1),
(15, 17, 'es', 1, 1, 1, 1, 1),
(16, 18, 'es', 1, 1, 1, 1, 1),
(17, 19, 'es', 1, 1, 1, 1, 1),
(18, 20, 'es', 1, 1, 1, 1, 1),
(19, 21, 'es', 1, 1, 1, 1, 1),
(20, 22, 'es', 1, 1, 1, 1, 1),
(21, 23, 'es', 1, 1, 1, 1, 1),
(22, 24, 'es', 1, 1, 1, 1, 1),
(23, 25, 'es', 1, 1, 1, 1, 1),
(24, 26, 'es', 1, 1, 1, 1, 1),
(25, 27, 'es', 1, 1, 1, 1, 1),
(26, 32, 'es', 1, 1, 1, 1, 1),
(27, 33, 'es', 1, 1, 1, 1, 1),
(28, 34, 'es', 1, 1, 1, 1, 1),
(29, 35, 'es', 1, 1, 1, 1, 1),
(30, 36, 'es', 1, 1, 1, 1, 1),
(31, 38, 'es', 1, 1, 1, 1, 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `teci_user_settings`
--
ALTER TABLE `teci_user_settings`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `teci_user_settings`
--
ALTER TABLE `teci_user_settings`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=32;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
