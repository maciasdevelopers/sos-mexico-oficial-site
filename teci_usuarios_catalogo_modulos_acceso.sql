-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: sdb-73.hosting.stackcp.net
-- Tiempo de generación: 10-09-2026 a las 00:59:45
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
-- Base de datos: `sosmexico-313537d573`
--

-- --------------------------------------------------------

--
-- Estructura de tabla para la tabla `teci_usuarios_catalogo_modulos_acceso`
--

CREATE TABLE `teci_usuarios_catalogo_modulos_acceso` (
  `id` int(10) NOT NULL,
  `token_permisos_menu` text NOT NULL,
  `modulo` text NOT NULL,
  `inside_abrev` text NOT NULL,
  `mantenimiento` tinyint(1) NOT NULL,
  `modulo_acceso_permitido` tinyint(1) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `teci_usuarios_catalogo_modulos_acceso`
--

INSERT INTO `teci_usuarios_catalogo_modulos_acceso` (`id`, `token_permisos_menu`, `modulo`, `inside_abrev`, `mantenimiento`, `modulo_acceso_permitido`) VALUES
(1, '253288c7-a5e4-45a9-938b-268957723fc0', 'Gerencia', 'gerencia_ssic', 0, 1),
(2, 'd57ac1f1-83cf-4058-8b63-626184847b6e', 'Ingresos y cuentas por cobrar', 'ingresos_ssic', 0, 1),
(3, '4593f31c-52cf-4a0d-b892-ccc664e3c190', 'Egresos y cuentas por pagar', 'egresos_ssic', 0, 1),
(4, 'e77ab0f3-1190-4128-9359-1d303783e18e', 'Inventarios', 'intentarios_ssic', 0, 1),
(5, '641065c0-fe34-4e0e-936a-e777d2601044', 'Producción en proceso', 'produc_process_ssic', 0, 1),
(6, '8b28cd04-8873-4f42-9ba9-b61988ee9511', 'Finanzas', 'finanzas_ssic', 0, 1),
(7, '38b2159f-14e2-4acb-9359-01147d73f0c0', 'Valor humano', 'valos_humano_ssic', 0, 1),
(8, '8a9dd1f2-8996-4503-9233-1574e46a38eb', 'Contabilidad', 'contabilidad_ssic', 0, 1),
(9, 'c1652abe-058a-43dd-99ad-c4784753f7ff', 'Tecnologías de la información', 'tec_info_ssic', 0, 1),
(10, 'b8361c3a-d576-46a5-88a0-c972b11b5cd4', 'ssic', 'ssic', 0, 1),
(11, 'f4cbae1b-b1ed-4fda-92cc-d11207bb3b89', 'descarga_xml', 'descarga_xml', 1, 0),
(12, 'e6fc4cc3-7d48-4360-bcc4-5d332e6c1f14', 'logistica', 'logistica', 1, 0),
(13, '7844ff75-9445-402f-8e61-d0921617012a', 'cotizaciones', 'cotizaciones', 0, 1),
(14, 'ae9b5144-7141-4874-90e3-a0d6cbb0b512', 'gestion_proyectos', 'gestion_proyectos', 0, 1),
(15, '6b56554f-9e3f-453a-9b2f-7725c73a7fd8', 'ter_asoc', 'ter_asoc', 0, 1),
(16, 'aeb49d88-9600-426b-951c-8dbd3b5797c0', 'ter_cli', 'ter_cli', 0, 1),
(17, '0adfab8f-aa79-41bc-a882-fbd2ab2ba2d2', 'ter_prv', 'ter_prv', 1, 0),
(18, 'd2201d36-dccf-4fa4-94cc-424cba2d65b3', 'ter_emp', 'ter_emp', 0, 1);

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `teci_usuarios_catalogo_modulos_acceso`
--
ALTER TABLE `teci_usuarios_catalogo_modulos_acceso`
  ADD PRIMARY KEY (`id`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `teci_usuarios_catalogo_modulos_acceso`
--
ALTER TABLE `teci_usuarios_catalogo_modulos_acceso`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=19;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
