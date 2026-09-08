-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Servidor: sdb-73.hosting.stackcp.net
-- Tiempo de generación: 07-09-2026 a las 23:43:19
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
-- Estructura de tabla para la tabla `teci_usuarios_catalogo`
--

CREATE TABLE `teci_usuarios_catalogo` (
  `id` int(10) NOT NULL,
  `usuario_token` text DEFAULT NULL,
  `usuario_folio` int(5) DEFAULT NULL,
  `usuario_fecha_registro` varchar(10) DEFAULT NULL,
  `usuario_alias` text DEFAULT NULL,
  `usuario_imagen_perfil` text DEFAULT NULL,
  `acceso_email` text NOT NULL,
  `acceso_codigo` text DEFAULT NULL,
  `acceso_password` text DEFAULT NULL,
  `login_permission` tinyint(1) NOT NULL DEFAULT 1,
  `jerarquia_main` enum('SGL1','SNR2','MADM','ONWR','RADM') DEFAULT NULL COMMENT '''SGL1 usuario Single (Operador)'',\r\n''SNR2 usuario Senior (Supervisor) que puede hacer validaciones más fuertes'',\r\n''MADM usuario Master (Administrador) usuario administrador de las empresas vinculadas al usuario onwer'',\r\n''ONWR usuario Owner (Dueño de empresa)'',\r\n''RADM usuario RootAdmin (Administrador general de todo el sistema)''',
  `tipo` int(10) NOT NULL,
  `empresa` int(10) NOT NULL,
  `empleado` int(10) DEFAULT NULL,
  `acreedor` int(10) DEFAULT NULL,
  `deudor` int(10) DEFAULT NULL,
  `nombre_identificacion` int(10) DEFAULT NULL,
  `created_at` text NOT NULL,
  `updated_at` text NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=latin1 COLLATE=latin1_swedish_ci;

--
-- Volcado de datos para la tabla `teci_usuarios_catalogo`
--

INSERT INTO `teci_usuarios_catalogo` (`id`, `usuario_token`, `usuario_folio`, `usuario_fecha_registro`, `usuario_alias`, `usuario_imagen_perfil`, `acceso_email`, `acceso_codigo`, `acceso_password`, `login_permission`, `jerarquia_main`, `tipo`, `empresa`, `empleado`, `acreedor`, `deudor`, `nombre_identificacion`, `created_at`, `updated_at`) VALUES
(1, 'ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4TjEyQT09OjoxMjM0NTY3ODEyMzQ1Njc4ZnRNZzFSSUQ1OE1VM0hYNkxZTjEyQT09OjoxMWXJpMDJObHVlL1pYSS81RCttUk5SUGx6UWl1NjEvVG1YSlR1Y1puYWk5RFk1T3d3VjFMRExZN3hOTlBxcGE0U3p1ZUM2UTRHVWp4UkFuR241aUxKbHdLU1JLZmFMeXpvK1p3WmZRemkyendCZGY1M0UwM0h2OGhyclRDMytMMnJRRENUUXB4RlRpOWpZeEVpYVR6Nis4b01VaXV0WHpVZ3JzWGg1Q3pGa3lzY0E1VGE2MzM2TjdGU1U0azMvMXFwTVM3YmJMM3p3QTdvYlAxQ3FjUDJVWlRyd09xYWJhUFBLRm1BdXpaVVpXc1Z0UUcxVWtJNDVVTjBjcE1Lb2hIRGpMT2NjY', 1, '1610924404', 'bXJNalQ4T2FtRUV6eTRkRkJFWnkzTDBSZnhoc1h3VUQ3Mkt2aXowY09Cbz06OjEyMzQ1Njc4MTIzNDU2Nzg=', 'T3FpY2xjR0NuUGRiRDMvVnVYc2x5dz09OjoxMjM0NTY3ODEyMzQ1Njc4', 'OWI5ZjZ1SDJ2eUZ2Z0E1cGY1UEs0VllHTU42SmdUb0NGMW92bkpZNVc0eFlsaTJpeTAzOWJsVEEwUDJ3SkVGUXRick1XZ09XaHk0Yk9vNDJMOFdsekFzRWNJNEpaWjZvMHhyRjMxT2dpSzhmVGlFMUQ2TUVnTFBrM3dZeGgxOG5VZVFJdmVsZG83S29ibnAyck9NdXN3SWpFS3g1aExZSjhCN3MvblRFbXdPR0t6V2xLWmtHRlhoT2dlbEhFUHR3OjoxMjM0NTY3ODEyMzQ1Njc4', 'SEdPSWErYmoxZFBjNjFGUmF2dUsyVjg2R082SDZtK0tETWx1K08vb202aTUvS1NhSzhTdWpTUUFCQ3l0bXpzaWN1Sm8yL3RqME1yVXlOakx2SEswdmgzcmY3dm95d1JsVWxraFF2WlVWYUVjTXJuNzdZSzJKVDdQa1U2TmMzQm85NFp3L1hWdnp3OVE5TWdvZjEwT21UZ0dkWVZ5QzFweVIvQldlQm5LK05ETElYaXBZeExrYXN5Y2hETld1NVJzOjoxMjM0NTY3ODEyMzQ1Njc4', 'MUYzWDMvTW5hY25GckZTNlJmNisvSmFCV0hnSGIrSmRaRlU5VzA1NEp0OGZ2UzFmWUJpRVplN2dVSmI2eUpLTnp4QjU5bXdMai9KRHpDUXlFSDdtU0JSUWV2YWVacFJnYk5OOFZmR0o0WFh1NFM4b2ZRUnNoRXFBMDNPbmdrRTBzOFBSelptbXJQSThHR2kzRTNQWVB1WDNqNG5HcE5EQVA4ZTNFWEM4RVo0blFWa2pTc2paMTlWbWJLWWVPODZvOjoxMjM0NTY3ODEyMzQ1Njc4', 1, 'RADM', 5, 14, 3, 9, NULL, NULL, '', '2026-01-04 01:14:25');

--
-- Índices para tablas volcadas
--

--
-- Indices de la tabla `teci_usuarios_catalogo`
--
ALTER TABLE `teci_usuarios_catalogo`
  ADD PRIMARY KEY (`id`),
  ADD KEY `tipo` (`tipo`),
  ADD KEY `empresa` (`empresa`),
  ADD KEY `empleado` (`empleado`),
  ADD KEY `nombre_identificacion` (`nombre_identificacion`),
  ADD KEY `acreedor` (`acreedor`);

--
-- AUTO_INCREMENT de las tablas volcadas
--

--
-- AUTO_INCREMENT de la tabla `teci_usuarios_catalogo`
--
ALTER TABLE `teci_usuarios_catalogo`
  MODIFY `id` int(10) NOT NULL AUTO_INCREMENT, AUTO_INCREMENT=2;

--
-- Restricciones para tablas volcadas
--

--
-- Filtros para la tabla `teci_usuarios_catalogo`
--
ALTER TABLE `teci_usuarios_catalogo`
  ADD CONSTRAINT `teci_usuarios_catalogo_ibfk_1` FOREIGN KEY (`nombre_identificacion`) REFERENCES `sos_personas` (`id`),
  ADD CONSTRAINT `teci_usuarios_catalogo_ibfk_2` FOREIGN KEY (`acreedor`) REFERENCES `fnzs_catalogo_acreedores` (`id`);
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
