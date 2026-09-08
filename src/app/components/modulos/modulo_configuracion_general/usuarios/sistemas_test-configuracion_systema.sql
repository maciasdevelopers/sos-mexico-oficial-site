-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: sdb-73.hosting.stackcp.net
-- Tiempo de generación: 08-09-2026 a las 03:18:47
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
-- Estructura de tabla para la tabla `configuracion_systema_cont`
--

CREATE TABLE `configuracion_systema_cont` (
  `id` int(10) NOT NULL,
  `acceso` tinyint(1) NOT NULL DEFAULT 0,
  `catalogos` tinyint(1) DEFAULT NULL,
  `cat_cuentas` tinyint(1) DEFAULT NULL,
  `estados_fin` tinyint(1) DEFAULT NULL,
  `reportes` tinyint(1) DEFAULT NULL,
  `jerarquia` char(1) DEFAULT NULL,
  `privilegio_crear` tinyint(1) DEFAULT NULL,
  `privilegio_editar` tinyint(1) DEFAULT NULL,
  `privilegio_consulta` tinyint(1) DEFAULT NULL,
  `privilegio_elimina` tinyint(1) DEFAULT NULL,
  `privilegio_ver_docs` tinyint(1) DEFAULT NULL,
  `empresa` int(10) DEFAULT NULL,
  `usuario` int(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `configuracion_systema_cont`
--

INSERT INTO `configuracion_systema_cont` (`id`, `acceso`, `catalogos`, `cat_cuentas`, `estados_fin`, `reportes`, `jerarquia`, `privilegio_crear`, `privilegio_editar`, `privilegio_consulta`, `privilegio_elimina`, `privilegio_ver_docs`, `empresa`, `usuario`) VALUES
(1, 1, NULL, NULL, NULL, NULL, 'P', 1, 1, 1, 1, 1, 1, 1),
(3, 1, NULL, NULL, NULL, NULL, 'P', 1, 1, 1, 1, 1, 1, 3),
(11, 0, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 14, 1),
(13, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 14, 3),
(53, 1, 0, 0, 0, 0, 'D', 0, 0, 0, 0, 0, 1, 35),
(54, 1, 0, 0, 0, 0, 'D', 0, 0, 0, 0, 0, 14, 36),
(55, 0, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 24, 3),
(56, 0, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 25, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuracion_systema_eegr`
--

CREATE TABLE `configuracion_systema_eegr` (
  `id` int(10) NOT NULL,
  `acceso` tinyint(1) NOT NULL DEFAULT 0,
  `catalogos` tinyint(1) DEFAULT NULL,
  `cat_prod` tinyint(1) DEFAULT NULL,
  `cat_serv` tinyint(1) DEFAULT NULL,
  `cat_actf` tinyint(1) DEFAULT NULL,
  `cat_acti` tinyint(1) DEFAULT NULL,
  `cat_prov` tinyint(1) DEFAULT NULL,
  `cat_esta` tinyint(1) DEFAULT NULL,
  `compras` tinyint(1) DEFAULT NULL,
  `comp_req` tinyint(1) DEFAULT NULL,
  `comp_cot` tinyint(1) DEFAULT NULL,
  `comp_dir` tinyint(1) DEFAULT NULL,
  `comp_seg` tinyint(1) DEFAULT NULL,
  `reembolsos` tinyint(1) NOT NULL,
  `justificaciones` tinyint(1) NOT NULL,
  `reportes` tinyint(1) NOT NULL,
  `jerarquia` char(1) DEFAULT NULL,
  `privilegio_crear` tinyint(1) DEFAULT NULL,
  `privilegio_editar` tinyint(1) DEFAULT NULL,
  `privilegio_consulta` tinyint(1) DEFAULT NULL,
  `privilegio_elimina` tinyint(1) DEFAULT NULL,
  `privilegio_ver_docs` tinyint(1) DEFAULT NULL,
  `empresa` int(10) DEFAULT NULL,
  `usuario` int(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `configuracion_systema_eegr`
--

INSERT INTO `configuracion_systema_eegr` (`id`, `acceso`, `catalogos`, `cat_prod`, `cat_serv`, `cat_actf`, `cat_acti`, `cat_prov`, `cat_esta`, `compras`, `comp_req`, `comp_cot`, `comp_dir`, `comp_seg`, `reembolsos`, `justificaciones`, `reportes`, `jerarquia`, `privilegio_crear`, `privilegio_editar`, `privilegio_consulta`, `privilegio_elimina`, `privilegio_ver_docs`, `empresa`, `usuario`) VALUES
(1, 1, 0, 1, 0, 0, 0, 0, 0, 1, 1, 1, 1, 0, 1, 1, 1, 'P', 1, 0, 1, 0, 0, 1, 1),
(3, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 0, 1, 0, 1, 'P', 1, 1, 1, 1, 1, 1, 3),
(11, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 0, 1, 1, 1, 1, 14, 1),
(13, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 0, 1, 1, 1, 1, 14, 3),
(54, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 'D', 0, 0, 0, 0, 0, 1, 35),
(55, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 'D', 0, 0, 0, 0, 0, 14, 36),
(56, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 24, 3),
(58, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 'D', 0, 0, 0, 0, 0, 24, 38),
(59, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 25, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuracion_systema_fnzs`
--

CREATE TABLE `configuracion_systema_fnzs` (
  `id` int(10) NOT NULL,
  `acceso` tinyint(1) NOT NULL DEFAULT 0,
  `catalogos` tinyint(1) DEFAULT NULL,
  `cat_cban` tinyint(1) DEFAULT NULL,
  `cat_caja` tinyint(1) DEFAULT NULL,
  `cat_moel` tinyint(1) DEFAULT NULL,
  `cat_disp` tinyint(1) DEFAULT NULL,
  `cmov_ban` tinyint(1) DEFAULT NULL,
  `cmov_efe` tinyint(1) DEFAULT NULL,
  `paym_ord` tinyint(1) DEFAULT NULL,
  `cuen_aju` tinyint(1) DEFAULT NULL,
  `info_ban` tinyint(1) DEFAULT NULL,
  `jerarquia` char(1) DEFAULT NULL,
  `privilegio_crear` tinyint(1) DEFAULT NULL,
  `privilegio_editar` tinyint(1) DEFAULT NULL,
  `privilegio_consulta` tinyint(1) DEFAULT NULL,
  `privilegio_elimina` tinyint(1) DEFAULT NULL,
  `privilegio_ver_docs` tinyint(1) DEFAULT NULL,
  `empresa` int(10) DEFAULT NULL,
  `usuario` int(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `configuracion_systema_fnzs`
--

INSERT INTO `configuracion_systema_fnzs` (`id`, `acceso`, `catalogos`, `cat_cban`, `cat_caja`, `cat_moel`, `cat_disp`, `cmov_ban`, `cmov_efe`, `paym_ord`, `cuen_aju`, `info_ban`, `jerarquia`, `privilegio_crear`, `privilegio_editar`, `privilegio_consulta`, `privilegio_elimina`, `privilegio_ver_docs`, `empresa`, `usuario`) VALUES
(1, 0, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, 'D', 1, 1, 1, 1, 1, 1, 1),
(3, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 1, NULL, NULL, 'P', 1, 1, 1, 1, 1, 1, 3),
(11, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 14, 1),
(13, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 14, 3),
(53, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 'D', 0, 0, 0, 0, 0, 1, 35),
(54, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 'D', 0, 0, 0, 0, 0, 14, 36),
(55, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 24, 3),
(56, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 25, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuracion_systema_ingr`
--

CREATE TABLE `configuracion_systema_ingr` (
  `id` int(10) NOT NULL,
  `acceso` tinyint(1) NOT NULL DEFAULT 0,
  `catalogos` tinyint(1) DEFAULT NULL,
  `cat_merc` tinyint(1) DEFAULT NULL,
  `cat_serv` tinyint(1) DEFAULT NULL,
  `cat_prec` tinyint(1) DEFAULT NULL,
  `cat_desc` tinyint(1) DEFAULT NULL,
  `cat_prom` tinyint(1) DEFAULT NULL,
  `cat_impu` tinyint(1) DEFAULT NULL,
  `cat_clie` tinyint(1) DEFAULT NULL,
  `ventas` tinyint(1) DEFAULT NULL,
  `vent_ped` tinyint(1) DEFAULT NULL,
  `vent_dir` tinyint(1) DEFAULT NULL,
  `vent_seg` tinyint(1) DEFAULT NULL,
  `vent_dev` tinyint(1) DEFAULT NULL,
  `vent_fac` tinyint(1) DEFAULT NULL,
  `jerarquia` char(1) DEFAULT NULL,
  `privilegio_crear` tinyint(1) DEFAULT NULL,
  `privilegio_editar` tinyint(1) DEFAULT NULL,
  `privilegio_consulta` tinyint(1) DEFAULT NULL,
  `privilegio_elimina` tinyint(1) DEFAULT NULL,
  `privilegio_ver_docs` tinyint(1) DEFAULT NULL,
  `empresa` int(10) DEFAULT NULL,
  `usuario` int(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `configuracion_systema_ingr`
--

INSERT INTO `configuracion_systema_ingr` (`id`, `acceso`, `catalogos`, `cat_merc`, `cat_serv`, `cat_prec`, `cat_desc`, `cat_prom`, `cat_impu`, `cat_clie`, `ventas`, `vent_ped`, `vent_dir`, `vent_seg`, `vent_dev`, `vent_fac`, `jerarquia`, `privilegio_crear`, `privilegio_editar`, `privilegio_consulta`, `privilegio_elimina`, `privilegio_ver_docs`, `empresa`, `usuario`) VALUES
(1, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'P', 1, 1, 1, 1, 1, 1, 1),
(3, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'P', 1, 1, 1, 1, 1, 1, 3),
(11, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 14, 1),
(13, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 14, 3),
(54, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 'D', 0, 0, 0, 0, 0, 1, 35),
(55, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 'D', 0, 0, 0, 0, 0, 14, 36),
(56, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 24, 3),
(57, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 25, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuracion_systema_teci`
--

CREATE TABLE `configuracion_systema_teci` (
  `id` int(10) NOT NULL,
  `acceso` tinyint(1) NOT NULL DEFAULT 0,
  `apps_complement` tinyint(1) DEFAULT NULL,
  `soporte` tinyint(1) DEFAULT NULL,
  `comunicacion` tinyint(1) DEFAULT NULL,
  `publicaciones` tinyint(1) DEFAULT NULL,
  `jerarquia` char(1) DEFAULT NULL,
  `privilegio_crear` tinyint(1) DEFAULT NULL,
  `privilegio_editar` tinyint(1) DEFAULT NULL,
  `privilegio_consulta` tinyint(1) DEFAULT NULL,
  `privilegio_elimina` tinyint(1) DEFAULT NULL,
  `privilegio_ver_docs` tinyint(1) DEFAULT NULL,
  `empresa` int(10) DEFAULT NULL,
  `usuario` int(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `configuracion_systema_teci`
--

INSERT INTO `configuracion_systema_teci` (`id`, `acceso`, `apps_complement`, `soporte`, `comunicacion`, `publicaciones`, `jerarquia`, `privilegio_crear`, `privilegio_editar`, `privilegio_consulta`, `privilegio_elimina`, `privilegio_ver_docs`, `empresa`, `usuario`) VALUES
(1, 1, NULL, NULL, NULL, NULL, 'P', 1, 1, 1, 1, 1, 1, 1),
(3, 1, NULL, NULL, NULL, NULL, 'P', 1, 1, 1, 1, 1, 1, 3),
(11, 0, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 14, 1),
(13, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 14, 3),
(53, 1, 0, 0, 0, 0, 'D', 0, 0, 0, 0, 0, 1, 35),
(54, 1, 0, 0, 0, 0, 'D', 0, 0, 0, 0, 0, 14, 36),
(55, 0, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 24, 3),
(56, 0, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 25, 1);

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `configuracion_systema_vhum`
--

CREATE TABLE `configuracion_systema_vhum` (
  `id` int(10) NOT NULL,
  `acceso` tinyint(1) NOT NULL DEFAULT 0,
  `catalogos` tinyint(1) DEFAULT NULL,
  `reembolsos` tinyint(1) DEFAULT NULL,
  `justificaciones` tinyint(1) DEFAULT NULL,
  `reportes` tinyint(1) DEFAULT NULL,
  `jerarquia` char(1) DEFAULT NULL,
  `privilegio_crear` tinyint(1) DEFAULT NULL,
  `privilegio_editar` tinyint(1) DEFAULT NULL,
  `privilegio_consulta` tinyint(1) DEFAULT NULL,
  `privilegio_elimina` tinyint(1) DEFAULT NULL,
  `privilegio_ver_docs` tinyint(1) DEFAULT NULL,
  `empresa` int(10) DEFAULT NULL,
  `usuario` int(10) DEFAULT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `configuracion_systema_vhum`
--

INSERT INTO `configuracion_systema_vhum` (`id`, `acceso`, `catalogos`, `reembolsos`, `justificaciones`, `reportes`, `jerarquia`, `privilegio_crear`, `privilegio_editar`, `privilegio_consulta`, `privilegio_elimina`, `privilegio_ver_docs`, `empresa`, `usuario`) VALUES
(1, 1, NULL, 1, 1, NULL, 'P', 1, 1, 1, 1, 1, 1, 1),
(3, 1, 1, 1, NULL, NULL, 'P', 1, 1, 1, 1, 1, 1, 3),
(11, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 14, 1),
(13, 1, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 14, 3),
(53, 1, 0, 0, NULL, 0, 'D', 0, 0, 0, 0, 0, 1, 35),
(54, 1, 0, 0, NULL, 0, 'D', 0, 0, 0, 0, 0, 14, 36),
(55, 0, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 24, 3),
(56, 0, 1, 1, 1, 1, 'P', 1, 1, 1, 1, 1, 25, 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `configuracion_systema_cont`
--
ALTER TABLE `configuracion_systema_cont`
  ADD PRIMARY KEY (`id`),
  ADD KEY `empresa` (`empresa`),
  ADD KEY `usuario` (`usuario`);

--
-- Indices de la tabla `configuracion_systema_eegr`
--
ALTER TABLE `configuracion_systema_eegr`
  ADD PRIMARY KEY (`id`),
  ADD KEY `empresa` (`empresa`),
  ADD KEY `usuario` (`usuario`);

--
-- Indices de la tabla `configuracion_systema_fnzs`
--
ALTER TABLE `configuracion_systema_fnzs`
  ADD PRIMARY KEY (`id`),
  ADD KEY `empresa` (`empresa`),
  ADD KEY `usuario` (`usuario`);

--
-- Indices de la tabla `configuracion_systema_ingr`
--
ALTER TABLE `configuracion_systema_ingr`
  ADD PRIMARY KEY (`id`),
  ADD KEY `empresa` (`empresa`),
  ADD KEY `usuario` (`usuario`);

--
-- Indices de la tabla `configuracion_systema_teci`
--
ALTER TABLE `configuracion_systema_teci`
  ADD PRIMARY KEY (`id`),
  ADD KEY `empresa` (`empresa`),
  ADD KEY `usuario` (`usuario`);

--
-- Indices de la tabla `configuracion_systema_vhum`
--
ALTER TABLE `configuracion_systema_vhum`
  ADD PRIMARY KEY (`id`),
  ADD KEY `empresa` (`empresa`),
  ADD KEY `usuario` (`usuario`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `configuracion_systema_cont`
--
ALTER TABLE `configuracion_systema_cont`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=57;

--
-- AUTO_INCREMENT de la tabla `configuracion_systema_eegr`
--
ALTER TABLE `configuracion_systema_eegr`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=60;

--
-- AUTO_INCREMENT de la tabla `configuracion_systema_fnzs`
--
ALTER TABLE `configuracion_systema_fnzs`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=57;

--
-- AUTO_INCREMENT de la tabla `configuracion_systema_ingr`
--
ALTER TABLE `configuracion_systema_ingr`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=58;

--
-- AUTO_INCREMENT de la tabla `configuracion_systema_teci`
--
ALTER TABLE `configuracion_systema_teci`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=57;

--
-- AUTO_INCREMENT de la tabla `configuracion_systema_vhum`
--
ALTER TABLE `configuracion_systema_vhum`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=57;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `configuracion_systema_cont`
--
ALTER TABLE `configuracion_systema_cont`
  ADD CONSTRAINT `configuracion_systema_cont_ibfk_1` FOREIGN KEY (`empresa`) REFERENCES `main_empresas` (`id`),
  ADD CONSTRAINT `configuracion_systema_cont_ibfk_2` FOREIGN KEY (`usuario`) REFERENCES `teci_usuarios_catalogo` (`id`);

--
-- Filtros para la tabla `configuracion_systema_eegr`
--
ALTER TABLE `configuracion_systema_eegr`
  ADD CONSTRAINT `configuracion_systema_eegr_ibfk_1` FOREIGN KEY (`empresa`) REFERENCES `main_empresas` (`id`),
  ADD CONSTRAINT `configuracion_systema_eegr_ibfk_2` FOREIGN KEY (`usuario`) REFERENCES `teci_usuarios_catalogo` (`id`);

--
-- Filtros para la tabla `configuracion_systema_fnzs`
--
ALTER TABLE `configuracion_systema_fnzs`
  ADD CONSTRAINT `configuracion_systema_fnzs_ibfk_1` FOREIGN KEY (`empresa`) REFERENCES `main_empresas` (`id`),
  ADD CONSTRAINT `configuracion_systema_fnzs_ibfk_2` FOREIGN KEY (`usuario`) REFERENCES `teci_usuarios_catalogo` (`id`);

--
-- Filtros para la tabla `configuracion_systema_ingr`
--
ALTER TABLE `configuracion_systema_ingr`
  ADD CONSTRAINT `configuracion_systema_ingr_ibfk_1` FOREIGN KEY (`empresa`) REFERENCES `main_empresas` (`id`),
  ADD CONSTRAINT `configuracion_systema_ingr_ibfk_2` FOREIGN KEY (`usuario`) REFERENCES `teci_usuarios_catalogo` (`id`);

--
-- Filtros para la tabla `configuracion_systema_teci`
--
ALTER TABLE `configuracion_systema_teci`
  ADD CONSTRAINT `configuracion_systema_teci_ibfk_1` FOREIGN KEY (`empresa`) REFERENCES `main_empresas` (`id`),
  ADD CONSTRAINT `configuracion_systema_teci_ibfk_2` FOREIGN KEY (`usuario`) REFERENCES `teci_usuarios_catalogo` (`id`);

--
-- Filtros para la tabla `configuracion_systema_vhum`
--
ALTER TABLE `configuracion_systema_vhum`
  ADD CONSTRAINT `configuracion_systema_vhum_ibfk_1` FOREIGN KEY (`empresa`) REFERENCES `main_empresas` (`id`),
  ADD CONSTRAINT `configuracion_systema_vhum_ibfk_2` FOREIGN KEY (`usuario`) REFERENCES `teci_usuarios_catalogo` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
