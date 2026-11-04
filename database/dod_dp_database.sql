-- MariaDB dump 10.19  Distrib 10.4.32-MariaDB, for Win64 (AMD64)
--
-- Host: localhost    Database: dod_dp_database
-- ------------------------------------------------------
-- Server version	10.4.32-MariaDB

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*!40111 SET @OLD_SQL_NOTES=@@SQL_NOTES, SQL_NOTES=0 */;

--
-- Table structure for table `acr_bulanan`
--

DROP TABLE IF EXISTS `acr_bulanan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `acr_bulanan` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tahun` year(4) NOT NULL,
  `bulan` tinyint(4) NOT NULL COMMENT '1=Jan, 12=Des',
  `jenis` enum('zakat','umum') NOT NULL COMMENT 'zakat=dana zakat, umum=semua jenis dana',
  `penghimpunan` bigint(20) NOT NULL,
  `penyaluran` bigint(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_acr` (`tahun`,`bulan`,`jenis`)
) ENGINE=InnoDB AUTO_INCREMENT=17 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `acr_bulanan`
--

LOCK TABLES `acr_bulanan` WRITE;
/*!40000 ALTER TABLE `acr_bulanan` DISABLE KEYS */;
INSERT INTO `acr_bulanan` VALUES (1,2026,1,'zakat',780366610,331171857,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(2,2026,2,'zakat',1988168347,708775214,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(3,2026,3,'zakat',10634675186,858233619,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(4,2026,4,'zakat',1050915897,2234812538,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(5,2026,5,'zakat',974441660,1211187055,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(6,2026,6,'zakat',1044542637,1292378048,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(7,2026,7,'zakat',801637215,1087355457,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(8,2026,8,'zakat',722073098,438155205,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(9,2026,1,'umum',3833215415,2296827426,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(10,2026,2,'umum',6646028064,3320913189,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(11,2026,3,'umum',20098070323,7343565329,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(12,2026,4,'umum',4381906925,7123046548,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(13,2026,5,'umum',12652063652,8687255591,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(14,2026,6,'umum',4095868842,10690729919,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(15,2026,7,'umum',3544146257,3510676853,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(16,2026,8,'umum',4178228345,2041195404,'2026-10-26 04:06:28','2026-10-26 04:06:28');
/*!40000 ALTER TABLE `acr_bulanan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `capaian_kpi`
--

DROP TABLE IF EXISTS `capaian_kpi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `capaian_kpi` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tahun` year(4) NOT NULL,
  `bulan` tinyint(4) NOT NULL COMMENT '1=Jan, 12=Des',
  `band_0` int(11) NOT NULL DEFAULT 0 COMMENT 'KPI = 0%',
  `band_1_69` int(11) NOT NULL DEFAULT 0 COMMENT 'KPI 1-69%',
  `band_70_89` int(11) NOT NULL DEFAULT 0 COMMENT 'KPI 70-89%',
  `band_90_99` int(11) NOT NULL DEFAULT 0 COMMENT 'KPI 90-99%',
  `band_100` int(11) NOT NULL DEFAULT 0 COMMENT 'KPI = 100%',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_kpi` (`tahun`,`bulan`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `capaian_kpi`
--

LOCK TABLES `capaian_kpi` WRITE;
/*!40000 ALTER TABLE `capaian_kpi` DISABLE KEYS */;
INSERT INTO `capaian_kpi` VALUES (1,2026,1,6,41,55,9,10,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(2,2026,2,2,33,53,16,13,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(3,2026,3,0,28,54,26,8,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(4,2026,4,6,39,48,19,7,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(5,2026,5,3,37,48,26,6,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(6,2026,6,4,33,56,17,8,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(7,2026,7,2,40,50,16,10,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(8,2026,8,0,37,41,26,15,'2026-10-26 04:06:28','2026-10-26 04:06:28');
/*!40000 ALTER TABLE `capaian_kpi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `er_sosmed`
--

DROP TABLE IF EXISTS `er_sosmed`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `er_sosmed` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tahun` year(4) NOT NULL,
  `target_er` decimal(5,2) NOT NULL COMMENT 'Target ER dalam persen',
  `realisasi_er` decimal(5,2) NOT NULL COMMENT 'Realisasi ER dalam persen',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_er` (`tahun`)
) ENGINE=InnoDB AUTO_INCREMENT=2 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `er_sosmed`
--

LOCK TABLES `er_sosmed` WRITE;
/*!40000 ALTER TABLE `er_sosmed` DISABLE KEYS */;
INSERT INTO `er_sosmed` VALUES (1,2026,0.50,1.97,'2026-10-26 04:06:28','2026-10-26 04:06:28');
/*!40000 ALTER TABLE `er_sosmed` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `keuangan_periode`
--

DROP TABLE IF EXISTS `keuangan_periode`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `keuangan_periode` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tahun` year(4) NOT NULL,
  `periode` varchar(10) NOT NULL DEFAULT 'Jan-Agt' COMMENT 'Label periode, misal Jan-Agt',
  `penghimpunan` bigint(20) NOT NULL,
  `operasional` bigint(20) NOT NULL,
  `target_rasio` decimal(5,2) NOT NULL COMMENT 'Target rasio operasional dalam persen',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_keuangan` (`tahun`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `keuangan_periode`
--

LOCK TABLES `keuangan_periode` WRITE;
/*!40000 ALTER TABLE `keuangan_periode` DISABLE KEYS */;
INSERT INTO `keuangan_periode` VALUES (1,2025,'Jan-Agt',43936307531,7403881169,17.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(2,2026,'Jan-Agt',59429527823,8681119382,16.00,'2026-10-26 04:06:28','2026-10-26 04:06:28');
/*!40000 ALTER TABLE `keuangan_periode` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `overview_rkat`
--

DROP TABLE IF EXISTS `overview_rkat`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `overview_rkat` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tahun` year(4) NOT NULL,
  `pos_anggaran` varchar(50) NOT NULL,
  `rkat` bigint(20) NOT NULL COMMENT 'Anggaran RKAT',
  `realisasi` bigint(20) NOT NULL COMMENT 'Realisasi aktual',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_rkat` (`tahun`,`pos_anggaran`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `overview_rkat`
--

LOCK TABLES `overview_rkat` WRITE;
/*!40000 ALTER TABLE `overview_rkat` DISABLE KEYS */;
INSERT INTO `overview_rkat` VALUES (1,2026,'Operasional',10126844511,8681119382,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(2,2026,'Penyaluran',32809885972,37377373847,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(3,2026,'Edukasi Ziswaf',612935000,932819344,'2026-10-26 04:06:28','2026-10-26 04:06:28');
/*!40000 ALTER TABLE `overview_rkat` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengentasan_kantor_pusat`
--

DROP TABLE IF EXISTS `pengentasan_kantor_pusat`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengentasan_kantor_pusat` (
  `tahun` year(4) NOT NULL,
  `no_urut` tinyint(4) NOT NULL,
  `nama_posisi` varchar(60) NOT NULL,
  `jumlah_jiwa` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`tahun`,`no_urut`),
  CONSTRAINT `ck_pengentasan_kp` CHECK (`jumlah_jiwa` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengentasan_kantor_pusat`
--

LOCK TABLES `pengentasan_kantor_pusat` WRITE;
/*!40000 ALTER TABLE `pengentasan_kantor_pusat` DISABLE KEYS */;
INSERT INTO `pengentasan_kantor_pusat` VALUES (2026,1,'Agung Wicaksono',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,2,'Novan Mahendra P.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,3,'M. Jusuf',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,4,'Guritno',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,5,'Ozi Riyanto',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,6,'Teguh Imami',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,7,'Mas Rudi',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,8,'Ainia',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,9,'M Iqbal Muharrom',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,10,'Hadi Prayitno',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,11,'David Prasetyo',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,12,'Mustika K.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,13,'Soegesty E. R.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,14,'Anggit H.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,15,'Sigit P.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,16,'Nurbudianta',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,17,'Puput Prasetyo',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,18,'Nur Wantika',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,19,'Iklil Imaroh',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,20,'M. Raihan N.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,21,'Yanuari Dwi P.',20,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,22,'Emma R.',10,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,23,'Ariska M.',20,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,24,'Silmi',20,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,25,'Nur Wicaksono',20,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,26,'Susanto',20,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,27,'Rangga',20,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,28,'Johantara',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,29,'Rima N.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,30,'Rosa Triashadi W.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,31,'Nanang F.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,32,'Syahrur Rizki',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,33,'Aisyah',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,34,'Mbak Vivi',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,35,'Rizki Wulan',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,36,'Juliandika',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,37,'Sutra M.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,38,'Indah Sari S.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,39,'Linda',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,40,'Nandir',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,41,'Agil Darmawan',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,42,'Wawan Setiawan',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,43,'Endra S.',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,44,'Ismi Rosalina',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,45,'Doris Fermansyah',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,46,'Budi Prasetyo',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,47,'Ayu Andini',2,'2026-11-02 04:34:52','2026-11-02 04:34:52');
/*!40000 ALTER TABLE `pengentasan_kantor_pusat` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `pengentasan_perwakilan`
--

DROP TABLE IF EXISTS `pengentasan_perwakilan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `pengentasan_perwakilan` (
  `tahun` year(4) NOT NULL,
  `perwakilan_id` int(11) NOT NULL,
  `jumlah_jiwa` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`tahun`,`perwakilan_id`),
  KEY `fk_pengentasan_perwakilan` (`perwakilan_id`),
  CONSTRAINT `fk_pengentasan_perwakilan` FOREIGN KEY (`perwakilan_id`) REFERENCES `perwakilan` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ck_pengentasan_nonneg` CHECK (`jumlah_jiwa` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `pengentasan_perwakilan`
--

LOCK TABLES `pengentasan_perwakilan` WRITE;
/*!40000 ALTER TABLE `pengentasan_perwakilan` DISABLE KEYS */;
INSERT INTO `pengentasan_perwakilan` VALUES (2026,1,20,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,2,80,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,3,60,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,4,80,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,5,1900,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,6,80,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,7,40,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,8,20,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,9,20,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2026,10,200,'2026-11-02 04:34:52','2026-11-02 04:34:52');
/*!40000 ALTER TABLE `pengentasan_perwakilan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `penyaluran_program`
--

DROP TABLE IF EXISTS `penyaluran_program`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `penyaluran_program` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tahun` year(4) NOT NULL,
  `bulan` tinyint(4) NOT NULL COMMENT '1=Jan, 12=Des',
  `program` varchar(30) NOT NULL,
  `penerima_manfaat` int(11) NOT NULL DEFAULT 0,
  `dana_tersalurkan` bigint(20) DEFAULT NULL COMMENT 'NULL jika data belum tersedia',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_penyaluran` (`tahun`,`bulan`,`program`)
) ENGINE=InnoDB AUTO_INCREMENT=49 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `penyaluran_program`
--

LOCK TABLES `penyaluran_program` WRITE;
/*!40000 ALTER TABLE `penyaluran_program` DISABLE KEYS */;
INSERT INTO `penyaluran_program` VALUES (1,2026,1,'Dakwah',23866,1017245380,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(2,2026,2,'Dakwah',48017,1452435811,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(3,2026,3,'Dakwah',96714,1551948650,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(4,2026,4,'Dakwah',21683,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(5,2026,5,'Dakwah',9506,1204324641,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(6,2026,6,'Dakwah',10163,1532537562,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(7,2026,7,'Dakwah',11612,960065425,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(8,2026,8,'Dakwah',28470,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(9,2026,1,'Ekonomi',2094,103920224,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(10,2026,2,'Ekonomi',3150,150291067,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(11,2026,3,'Ekonomi',5100,232208200,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(12,2026,4,'Ekonomi',3085,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(13,2026,5,'Ekonomi',2777,122999577,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(14,2026,6,'Ekonomi',2986,161348572,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(15,2026,7,'Ekonomi',2048,181457272,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(16,2026,8,'Ekonomi',596,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(17,2026,1,'Kemanusiaan',1396,413443583,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(18,2026,2,'Kemanusiaan',10869,1836059433,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(19,2026,3,'Kemanusiaan',1437,3482270824,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(20,2026,4,'Kemanusiaan',4329,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(21,2026,5,'Kemanusiaan',359057,5408592607,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(22,2026,6,'Kemanusiaan',3763,8164522204,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(23,2026,7,'Kemanusiaan',1381,1586857584,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(24,2026,8,'Kemanusiaan',5699,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(25,2026,1,'Kesehatan',284,23976020,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(26,2026,2,'Kesehatan',916,86321100,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(27,2026,3,'Kesehatan',788,42262730,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(28,2026,4,'Kesehatan',1963,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(29,2026,5,'Kesehatan',973,43954800,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(30,2026,6,'Kesehatan',990,147672000,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(31,2026,7,'Kesehatan',1386,161841000,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(32,2026,8,'Kesehatan',1530,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(33,2026,1,'Pendidikan',5777,753298283,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(34,2026,2,'Pendidikan',11516,1425924699,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(35,2026,3,'Pendidikan',5036,585409477,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(36,2026,4,'Pendidikan',4949,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(37,2026,5,'Pendidikan',5591,781927020,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(38,2026,6,'Pendidikan',7179,684649581,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(39,2026,7,'Pendidikan',7165,892664407,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(40,2026,8,'Pendidikan',4440,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(41,2026,1,'Lingkungan',12695,1500000,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(42,2026,2,'Lingkungan',1331,0,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(43,2026,3,'Lingkungan',4363,0,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(44,2026,4,'Lingkungan',1297,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(45,2026,5,'Lingkungan',1295,1500000,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(46,2026,6,'Lingkungan',1260,0,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(47,2026,7,'Lingkungan',1317,227500,'2026-10-26 04:24:43','2026-10-26 04:24:43'),(48,2026,8,'Lingkungan',4872,NULL,'2026-10-26 04:24:43','2026-10-26 04:24:43');
/*!40000 ALTER TABLE `penyaluran_program` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `perwakilan`
--

DROP TABLE IF EXISTS `perwakilan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `perwakilan` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nama` varchar(40) NOT NULL,
  `tipe` enum('wilayah','pusat','belum_dialokasi') NOT NULL DEFAULT 'wilayah',
  `urutan` tinyint(4) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_perwakilan_nama` (`nama`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `perwakilan`
--

LOCK TABLES `perwakilan` WRITE;
/*!40000 ALTER TABLE `perwakilan` DISABLE KEYS */;
INSERT INTO `perwakilan` VALUES (1,'Kep. Riau','wilayah',1,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,'Sumatera Selatan','wilayah',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(3,'DK Jakarta','wilayah',3,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(4,'DI Yogyakarta','wilayah',4,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(5,'Jawa Timur','wilayah',5,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(6,'Kalimantan Selatan','wilayah',6,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(7,'Bali','wilayah',7,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(8,'Sulawesi Selatan','wilayah',8,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(9,'Gorontalo','wilayah',9,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(10,'Kantor Pusat','pusat',10,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(11,'Belum Dialokasi','belum_dialokasi',11,'2026-11-02 04:34:52','2026-11-02 04:34:52');
/*!40000 ALTER TABLE `perwakilan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `program`
--

DROP TABLE IF EXISTS `program`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `program` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nama` varchar(30) NOT NULL,
  `urutan` tinyint(4) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_program_nama` (`nama`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `program`
--

LOCK TABLES `program` WRITE;
/*!40000 ALTER TABLE `program` DISABLE KEYS */;
INSERT INTO `program` VALUES (1,'Ekonomi',1,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,'Pendidikan',2,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(3,'Lingkungan',3,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(4,'Kemanusiaan',4,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(5,'Kesehatan',5,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(6,'Dakwah',6,'2026-11-02 04:34:52','2026-11-02 04:34:52');
/*!40000 ALTER TABLE `program` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proyeksi_alokasi`
--

DROP TABLE IF EXISTS `proyeksi_alokasi`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `proyeksi_alokasi` (
  `skenario_id` int(11) NOT NULL,
  `perwakilan_id` int(11) NOT NULL,
  `sub_program_id` int(11) NOT NULL,
  `jenis_salur` enum('reguler','khusus','gabungan') NOT NULL,
  `nominal` bigint(20) NOT NULL DEFAULT 0 COMMENT 'rupiah',
  `penerima_manfaat` decimal(14,4) NOT NULL DEFAULT 0.0000 COMMENT 'hasil rumus Excel, pecahan wajar; dibulatkan di view',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`skenario_id`,`perwakilan_id`,`sub_program_id`,`jenis_salur`),
  KEY `idx_alokasi_perwakilan` (`perwakilan_id`),
  KEY `idx_alokasi_sub` (`sub_program_id`),
  CONSTRAINT `fk_alokasi_perwakilan` FOREIGN KEY (`perwakilan_id`) REFERENCES `perwakilan` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_alokasi_skenario` FOREIGN KEY (`skenario_id`) REFERENCES `skenario` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_alokasi_sub` FOREIGN KEY (`sub_program_id`) REFERENCES `sub_program` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ck_alokasi_nonneg` CHECK (`nominal` >= 0 and `penerima_manfaat` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proyeksi_alokasi`
--

LOCK TABLES `proyeksi_alokasi` WRITE;
/*!40000 ALTER TABLE `proyeksi_alokasi` DISABLE KEYS */;
INSERT INTO `proyeksi_alokasi` VALUES (1,1,1,'reguler',26496000,3.7851,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,1,'khusus',102736704,14.6767,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,2,'reguler',21504000,1.0752,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,2,'khusus',77866436,3.8933,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,5,'reguler',8435184,1.3436,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,5,'khusus',4121176,0.6564,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,8,'reguler',5528639,6.7179,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,8,'khusus',2701125,3.2821,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,10,'reguler',75076176,940.5001,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,10,'khusus',36679944,459.4999,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,11,'gabungan',0,980.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,13,'gabungan',0,980.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,14,'reguler',12000000,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,15,'reguler',2425876,34.6554,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,15,'khusus',45121294,644.5899,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,16,'khusus',378000000,9070.1229,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,17,'khusus',70560025,2240.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,18,'reguler',22200000,180.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,18,'khusus',22200000,180.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,19,'reguler',2153473,71.7825,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,19,'khusus',30775493,1025.8498,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,19,'gabungan',0,89.8325,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,20,'reguler',2064639,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,22,'khusus',72465465,28.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,23,'khusus',14000000,28.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,1,24,'khusus',72465465,840.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,1,'reguler',26496000,3.7851,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,1,'khusus',110075040,15.7250,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,2,'reguler',21504000,1.0752,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,2,'khusus',85299677,4.2650,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,5,'reguler',8524307,1.3578,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,5,'khusus',4032053,0.6422,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,8,'reguler',5587052,6.7888,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,8,'khusus',2642712,3.2112,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,10,'reguler',81288641,1018.3254,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,10,'khusus',38450059,481.6746,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,11,'gabungan',0,1050.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,13,'gabungan',0,1050.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,14,'reguler',12000000,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,15,'reguler',2264151,32.3450,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,15,'khusus',45283019,646.9003,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,16,'khusus',405000000,9717.9888,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,17,'khusus',75600026,2400.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,19,'reguler',2153473,71.7825,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,19,'khusus',32973742,1099.1247,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,19,'gabungan',0,93.5901,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,20,'reguler',2064639,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,22,'khusus',77641569,30.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,23,'khusus',15000000,30.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,2,24,'khusus',77641569,900.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,1,'reguler',13248000,1.8926,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,1,'khusus',113744208,16.2492,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,2,'reguler',10752000,0.5376,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,2,'khusus',104658630,5.2329,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,5,'reguler',6976103,1.1112,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,5,'khusus',5580257,0.8888,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,8,'reguler',22861595,27.7792,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,8,'khusus',18287229,22.2208,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,10,'reguler',68742303,861.1539,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,10,'khusus',54987687,688.8461,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,11,'gabungan',0,1085.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,13,'gabungan',0,1085.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,14,'reguler',6000000,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,15,'reguler',547779,7.8254,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,15,'khusus',23225806,331.7972,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,16,'khusus',418500000,10041.9218,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,17,'khusus',78120027,2480.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,19,'reguler',1076737,35.8912,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,19,'khusus',34072867,1135.7622,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,19,'gabungan',0,76.8559,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,20,'reguler',1032320,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,22,'khusus',80229622,31.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,23,'khusus',15500000,31.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,3,24,'khusus',80229622,930.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,1,'reguler',13248000,1.8926,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,1,'khusus',223819248,31.9742,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,2,'reguler',10752000,0.5376,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,2,'khusus',223886063,11.1943,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,4,'reguler',25974197,2.2000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,4,'khusus',92089403,7.8000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,5,'reguler',27624210,4.4000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,5,'khusus',97939390,15.6000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,6,'reguler',77765247,8.8001,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,6,'khusus',275710366,31.1999,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,8,'reguler',9052813,11.0001,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,8,'khusus',32096011,38.9999,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,10,'reguler',53563534,671.0053,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,10,'khusus',189905156,2378.9947,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,11,'gabungan',0,2135.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,13,'gabungan',0,2135.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,14,'reguler',6000000,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,15,'reguler',278379,3.9768,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,15,'khusus',23495206,335.6458,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,16,'khusus',823500000,19759.9106,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,17,'khusus',153720054,4880.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,19,'reguler',1076737,35.8912,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,19,'khusus',67046609,2234.8870,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,19,'gabungan',0,133.2201,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,20,'reguler',1032320,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,22,'khusus',157871191,61.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,23,'khusus',30500000,61.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,4,24,'khusus',157871191,1830.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,1,'reguler',1192320000,170.3314,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,1,'khusus',2146463280,306.6376,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,2,'reguler',967680000,48.3840,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,2,'khusus',1251084868,62.5542,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,4,'reguler',40187135,3.4039,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,4,'khusus',195940065,16.5961,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,5,'reguler',32055020,5.1058,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,5,'khusus',156290380,24.8942,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,6,'reguler',112798094,12.7645,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,6,'khusus',549968680,62.2355,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,7,'reguler',1200000000,167.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,8,'reguler',35016155,42.5482,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,8,'khusus',170727962,207.4518,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,9,'reguler',42859774,5.1058,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,9,'khusus',208971026,24.8942,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,10,'reguler',397383822,4978.1377,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,10,'khusus',1937520828,24271.8623,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,11,'gabungan',0,20475.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,12,'khusus',0,20000.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,13,'gabungan',0,20475.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,14,'reguler',540000000,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,15,'reguler',235123367,3358.9052,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,15,'khusus',1904499274,27207.1325,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,16,'khusus',7897500000,189500.7816,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,17,'khusus',1474200515,46800.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,18,'reguler',88800000,540.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,18,'khusus',88800000,900.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,19,'reguler',96906311,3230.2104,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,19,'khusus',642987972,21432.9324,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,19,'gabungan',0,2774.2681,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,20,'reguler',92908783,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,21,'khusus',1459569758,30.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,22,'khusus',1514010600,585.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,23,'khusus',292500000,585.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,5,24,'khusus',1514010600,17550.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,1,'reguler',13248000,1.8926,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,1,'khusus',106405872,15.2008,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,2,'reguler',10752000,0.5376,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,2,'khusus',96781162,4.8391,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,5,'reguler',31001121,4.9379,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,5,'khusus',31780679,5.0621,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,8,'reguler',4063788,4.9379,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,8,'khusus',4165977,5.0621,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,10,'reguler',57155091,715.9977,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,10,'khusus',58592319,734.0023,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,11,'gabungan',0,1015.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,13,'gabungan',0,1015.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,14,'reguler',6000000,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,15,'reguler',585556,8.3651,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,15,'khusus',23188029,331.2576,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,16,'khusus',391500000,9394.0558,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,17,'khusus',73080026,2320.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,18,'reguler',22200000,180.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,18,'khusus',22200000,180.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,19,'reguler',1076737,35.8912,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,19,'khusus',31874617,1062.4872,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,19,'gabungan',0,73.0983,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,20,'reguler',1032320,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,22,'khusus',75053517,29.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,23,'khusus',14500000,29.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,6,24,'khusus',75053517,870.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,1,'reguler',13248000,1.8926,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,1,'khusus',77052528,11.0075,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,2,'reguler',10752000,0.5376,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,2,'khusus',65529185,3.2765,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,5,'reguler',8016137,1.2768,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,5,'khusus',4540223,0.7232,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,8,'reguler',5253985,6.3841,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,8,'khusus',2975780,3.6159,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,10,'reguler',53509878,670.3331,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,10,'khusus',30307212,379.6669,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,11,'gabungan',0,735.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,12,'khusus',0,10000.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,13,'gabungan',0,735.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,14,'reguler',6000000,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,15,'reguler',808626,11.5518,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,15,'khusus',22964959,328.0709,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,16,'khusus',283500000,6802.5922,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,17,'khusus',52920018,1680.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,19,'reguler',1076737,35.8912,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,19,'khusus',23081619,769.3873,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,19,'gabungan',0,58.0679,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,20,'reguler',1032320,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,21,'khusus',243261627,5.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,22,'khusus',54349098,21.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,23,'khusus',10500000,21.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,7,24,'khusus',54349098,630.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,1,'reguler',13248000,1.8926,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,1,'khusus',84390864,12.0558,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,2,'reguler',10752000,0.5376,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,2,'khusus',73290040,3.6645,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,5,'reguler',8157087,1.2993,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,5,'khusus',4399273,0.7007,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,8,'reguler',5346367,6.4964,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,8,'khusus',2883398,3.5036,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,10,'reguler',59636545,747.0836,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,10,'khusus',32163125,402.9164,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,11,'gabungan',0,805.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,13,'gabungan',0,805.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,14,'reguler',6000000,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,15,'reguler',738310,10.5473,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,15,'khusus',23035275,329.0754,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,16,'khusus',310500000,7450.4581,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,17,'khusus',57960020,1840.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,19,'reguler',1076737,35.8912,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,19,'khusus',25279869,842.6623,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,19,'gabungan',0,61.8255,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,20,'reguler',1032320,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,22,'khusus',59525203,23.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,23,'khusus',11500000,23.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,8,24,'khusus',59525203,690.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,1,'reguler',13248000,1.8926,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,1,'khusus',77052528,11.0075,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,2,'reguler',10752000,0.5376,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,2,'khusus',65529185,3.2765,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,5,'reguler',27078764,4.3132,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,5,'khusus',35703036,5.6868,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,8,'reguler',3549625,4.3132,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,8,'khusus',4680140,5.6868,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,10,'reguler',36151611,452.8813,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,10,'khusus',47665479,597.1187,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,11,'gabungan',0,735.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,13,'gabungan',0,735.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,14,'reguler',6000000,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,15,'reguler',808625,11.5518,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,15,'khusus',22964960,328.0709,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,16,'khusus',283500000,6802.5922,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,17,'khusus',52920018,1680.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,19,'reguler',1076737,35.8912,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,19,'khusus',23081620,769.3873,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,19,'gabungan',0,58.0679,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,20,'reguler',1032320,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,21,'khusus',243261626,5.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,22,'khusus',54349098,21.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,23,'khusus',10500000,21.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,9,24,'khusus',54349098,630.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,1,'reguler',1015680000,145.0971,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,1,'khusus',252427728,36.0611,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,2,'reguler',824320000,41.2160,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,2,'khusus',1128411764,56.4206,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,3,'khusus',375000000,5.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,4,'reguler',77919911,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,4,'khusus',158207289,20.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,5,'reguler',41434890,6.5998,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,5,'khusus',84128710,13.4002,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,6,'reguler',116643861,13.1997,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,6,'khusus',236831752,26.8003,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,8,'reguler',27157504,32.9991,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,8,'khusus',55140143,67.0009,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,9,'reguler',55401308,6.5998,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,9,'khusus',112485892,13.4002,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,10,'reguler',225222526,2821.4252,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,10,'khusus',457288064,5728.5748,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,11,'gabungan',0,5985.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,12,'khusus',0,5000.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,13,'gabungan',0,5985.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,14,'reguler',460000000,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,15,'reguler',583691934,8338.4562,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,15,'khusus',1238949575,17699.2796,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,16,'khusus',2308500000,55392.5362,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,17,'khusus',430920151,13680.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,18,'reguler',24200000,180.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,18,'khusus',20200000,180.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,19,'reguler',14783837,492.7946,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,19,'khusus',205694712,6856.4904,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,19,'gabungan',0,3415.6566,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,20,'reguler',79144519,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,21,'khusus',486523253,10.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,22,'khusus',442556945,171.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,23,'khusus',85500000,171.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,10,24,'khusus',442556945,5130.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,11,1,'gabungan',0,625.9189,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,11,2,'gabungan',0,247.2111,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(1,11,19,'reguler',67765984,0.0000,'2026-11-02 04:34:52','2026-11-02 04:34:52');
/*!40000 ALTER TABLE `proyeksi_alokasi` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proyeksi_bulanan`
--

DROP TABLE IF EXISTS `proyeksi_bulanan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `proyeksi_bulanan` (
  `skenario_id` int(11) NOT NULL,
  `program_id` int(11) NOT NULL,
  `jenis_salur` enum('reguler','khusus') NOT NULL,
  `bulan` tinyint(4) NOT NULL COMMENT '1=Jan, 12=Des',
  `nominal` bigint(20) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`skenario_id`,`program_id`,`jenis_salur`,`bulan`),
  KEY `idx_bulanan_program` (`program_id`),
  CONSTRAINT `fk_bulanan_program` FOREIGN KEY (`program_id`) REFERENCES `program` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_bulanan_skenario` FOREIGN KEY (`skenario_id`) REFERENCES `skenario` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ck_bulanan` CHECK (`bulan` between 1 and 12 and `nominal` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proyeksi_bulanan`
--

LOCK TABLES `proyeksi_bulanan` WRITE;
/*!40000 ALTER TABLE `proyeksi_bulanan` DISABLE KEYS */;
INSERT INTO `proyeksi_bulanan` VALUES (2,1,'reguler',1,260000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',2,260000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',3,260000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',4,378750000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',5,378750000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',6,378750000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',7,430000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',8,378750000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',9,378750000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',10,378750000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',11,378750000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',12,378750000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',1,405505640,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',2,530506760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',3,455506760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',4,405506760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',5,480506760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',6,480506760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',7,533006760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',8,503006760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',9,503006760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',10,593006760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',11,480506760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',12,405506760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',1,195000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',2,195000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',3,195000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',4,269850000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',5,269850000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',6,269850000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',7,436200000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',8,269850000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',9,269850000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',10,269850000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',11,269850000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',12,269850000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',1,408213900,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',2,408215100,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',3,408215100,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',4,408215100,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',5,533215100,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',6,408215100,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',7,408215100,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',8,583215100,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',9,408215100,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',10,528215100,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',11,528215100,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',12,408215100,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',1,65000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',2,65000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',3,65000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',4,98125000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',5,98125000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',6,98125000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',7,80000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',8,98125000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',9,98125000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',10,98125000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',11,98125000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',12,98125000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',1,233795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',2,233795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',3,258795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',4,233795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',5,233795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',6,233795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',7,233795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',8,383795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',9,383795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',10,303795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',11,233795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',12,183795000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',1,32500000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',2,32500000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',3,32500000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',4,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',5,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',6,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',7,44000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',8,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',9,48566000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',10,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',11,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',12,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',1,316316400,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',2,766317600,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',3,2091317600,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',4,3816317600,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',5,10316317600,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',6,316317600,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',7,391317600,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',8,316317600,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',9,373817600,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',10,378817600,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',11,316317600,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',12,316317600,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',1,32500000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',2,32500000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',3,32500000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',4,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',5,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',6,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',7,44000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',8,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',9,48566000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',10,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',11,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',12,48562000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',1,94605760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',2,94605760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',3,94605760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',4,94605760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',5,94605760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',6,153355760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',7,94605760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',8,138355760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',9,127105760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',10,94605760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',11,94605760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',12,94605760,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',1,65000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',2,65000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',3,65000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',4,98126000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',5,98126000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',6,98126000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',7,80000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',8,98126000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',9,98126000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',10,98126000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',11,98126000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',12,98118000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',1,564526300,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',2,674927580,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',3,724926700,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',4,564926700,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',5,564926700,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',6,564926700,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',7,564926700,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',8,564926700,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',9,564926700,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',10,564926700,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',11,564926700,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',12,564926700,'2026-11-02 04:34:52','2026-11-02 04:34:52');
/*!40000 ALTER TABLE `proyeksi_bulanan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proyeksi_perwakilan_program`
--

DROP TABLE IF EXISTS `proyeksi_perwakilan_program`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `proyeksi_perwakilan_program` (
  `skenario_id` int(11) NOT NULL,
  `perwakilan_id` int(11) NOT NULL,
  `program_id` int(11) NOT NULL,
  `nominal` bigint(20) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`skenario_id`,`perwakilan_id`,`program_id`),
  KEY `idx_ppp_program` (`program_id`),
  KEY `fk_ppp_perwakilan` (`perwakilan_id`),
  CONSTRAINT `fk_ppp_perwakilan` FOREIGN KEY (`perwakilan_id`) REFERENCES `perwakilan` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_ppp_program` FOREIGN KEY (`program_id`) REFERENCES `program` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_ppp_skenario` FOREIGN KEY (`skenario_id`) REFERENCES `skenario` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `ck_ppp_nonneg` CHECK (`nominal` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proyeksi_perwakilan_program`
--

LOCK TABLES `proyeksi_perwakilan_program` WRITE;
/*!40000 ALTER TABLE `proyeksi_perwakilan_program` DISABLE KEYS */;
INSERT INTO `proyeksi_perwakilan_program` VALUES (2,1,1,209730240,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,2,188280240,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,3,100215120,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,4,558042680,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,5,41567535,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,6,209364185,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,1,221282400,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,2,199157400,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,3,106516200,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,4,597474300,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,5,44108074,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,6,223461626,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,1,203058480,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,2,186595980,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,3,103666740,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,4,614190110,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,5,42378343,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,6,224510347,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,1,376340880,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,2,349753380,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,3,198182940,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,4,1205664410,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,5,80486416,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,6,435971974,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,1,5539006800,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,2,4801569300,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,3,2383065900,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,4,11803748850,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,5,1013107435,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,6,4663501715,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,1,191506320,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,2,175718820,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,3,97365660,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,4,574758490,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,5,39837804,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,6,210412906,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,7,1,145297680,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,7,2,132210180,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,7,3,72161340,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,7,4,417032010,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,7,5,29675652,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,7,6,154023139,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,8,1,156849840,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,8,2,143087340,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,8,3,78462420,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,8,4,456463630,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,8,5,32216190,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,8,6,168120580,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,9,1,145297680,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,9,2,132210180,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,9,3,72161340,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,9,4,417032010,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,9,5,29675652,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,9,6,154023138,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,10,1,2827709680,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,10,2,2309997180,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,10,3,998742340,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,10,4,3601403510,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,10,5,447216019,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,10,6,1665331270,'2026-11-02 04:34:52','2026-11-02 04:34:52');
/*!40000 ALTER TABLE `proyeksi_perwakilan_program` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `proyeksi_sumber_dana`
--

DROP TABLE IF EXISTS `proyeksi_sumber_dana`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `proyeksi_sumber_dana` (
  `skenario_id` int(11) NOT NULL,
  `program_id` int(11) NOT NULL,
  `jenis_salur` enum('reguler','khusus') NOT NULL,
  `sumber_dana_id` int(11) NOT NULL,
  `nominal` bigint(20) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`skenario_id`,`program_id`,`jenis_salur`,`sumber_dana_id`),
  KEY `idx_sd_program` (`program_id`),
  KEY `idx_sd_sumber` (`sumber_dana_id`),
  CONSTRAINT `fk_sd_program` FOREIGN KEY (`program_id`) REFERENCES `program` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `fk_sd_skenario` FOREIGN KEY (`skenario_id`) REFERENCES `skenario` (`id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_sd_sumber` FOREIGN KEY (`sumber_dana_id`) REFERENCES `sumber_dana` (`id`) ON UPDATE CASCADE,
  CONSTRAINT `ck_sd_nonneg` CHECK (`nominal` >= 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `proyeksi_sumber_dana`
--

LOCK TABLES `proyeksi_sumber_dana` WRITE;
/*!40000 ALTER TABLE `proyeksi_sumber_dana` DISABLE KEYS */;
INSERT INTO `proyeksi_sumber_dana` VALUES (2,1,'reguler',1,2256375000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'reguler',2,1983625000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',1,455000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',3,4411080000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',5,810000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'khusus',6,100000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',1,1692278000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'reguler',2,1487722000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',1,487500000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',3,4411080000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,2,'khusus',5,540000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',1,564098000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'reguler',2,495902000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',3,2205540000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,3,'khusus',5,945000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',1,282048000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'reguler',2,247952000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',1,487500000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',3,3308310000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',4,13500000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',5,270000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,4,'khusus',6,2150000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',1,282048000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'reguler',2,247952000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',1,32499120,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',3,1102770000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,5,'khusus',5,135000000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',1,564090000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'reguler',2,495910000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',1,162500000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',3,6616220000,'2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,6,'khusus',6,270000880,'2026-11-02 04:34:52','2026-11-02 04:34:52');
/*!40000 ALTER TABLE `proyeksi_sumber_dana` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `rasio_perwakilan`
--

DROP TABLE IF EXISTS `rasio_perwakilan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `rasio_perwakilan` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tahun` year(4) NOT NULL,
  `perwakilan` varchar(30) NOT NULL,
  `jenis` enum('semua_dana','tidak_terikat') NOT NULL,
  `rasio` decimal(7,2) NOT NULL COMMENT 'Rasio dalam persen',
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_perwakilan` (`tahun`,`perwakilan`,`jenis`)
) ENGINE=InnoDB AUTO_INCREMENT=23 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `rasio_perwakilan`
--

LOCK TABLES `rasio_perwakilan` WRITE;
/*!40000 ALTER TABLE `rasio_perwakilan` DISABLE KEYS */;
INSERT INTO `rasio_perwakilan` VALUES (1,2026,'JATIM','semua_dana',6.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(2,2026,'KALSEL','semua_dana',9.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(3,2026,'SUMSEL','semua_dana',7.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(4,2026,'KEPRI','semua_dana',23.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(5,2026,'DKJ','semua_dana',8.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(6,2026,'JATENG & DIY','semua_dana',4.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(7,2026,'BALI - NUSRA','semua_dana',17.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(8,2026,'SULMAL','semua_dana',22.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(9,2026,'GORONTALO','semua_dana',9.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(10,2026,'KALBAR','semua_dana',16.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(11,2026,'SUMUT','semua_dana',486.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(12,2026,'JATIM','tidak_terikat',17.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(13,2026,'KALSEL','tidak_terikat',10.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(14,2026,'SUMSEL','tidak_terikat',14.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(15,2026,'KEPRI','tidak_terikat',15.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(16,2026,'DKJ','tidak_terikat',14.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(17,2026,'JATENG & DIY','tidak_terikat',8.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(18,2026,'BALI - NUSRA','tidak_terikat',14.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(19,2026,'SULMAL','tidak_terikat',16.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(20,2026,'GORONTALO','tidak_terikat',12.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(21,2026,'KALBAR','tidak_terikat',2697.00,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(22,2026,'SUMUT','tidak_terikat',647.00,'2026-10-26 04:06:28','2026-10-26 04:06:28');
/*!40000 ALTER TABLE `rasio_perwakilan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sdm_bulanan`
--

DROP TABLE IF EXISTS `sdm_bulanan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sdm_bulanan` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tahun` year(4) NOT NULL,
  `bulan` tinyint(4) NOT NULL COMMENT '1=Jan, 12=Des',
  `amil` int(11) NOT NULL DEFAULT 0,
  `sobat_zakat` int(11) NOT NULL DEFAULT 0,
  `magang` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sdm` (`tahun`,`bulan`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sdm_bulanan`
--

LOCK TABLES `sdm_bulanan` WRITE;
/*!40000 ALTER TABLE `sdm_bulanan` DISABLE KEYS */;
INSERT INTO `sdm_bulanan` VALUES (1,2026,1,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(2,2026,2,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(3,2026,3,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(4,2026,4,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(5,2026,5,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(6,2026,6,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(7,2026,7,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(8,2026,8,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(9,2026,9,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(10,2026,10,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(11,2026,11,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(12,2026,12,125,20,15,'2026-10-26 04:06:28','2026-10-26 04:06:28');
/*!40000 ALTER TABLE `sdm_bulanan` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `skenario`
--

DROP TABLE IF EXISTS `skenario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `skenario` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `kode` varchar(30) NOT NULL,
  `nama` varchar(100) NOT NULL,
  `tahun` year(4) NOT NULL,
  `status` enum('acuan','alternatif') NOT NULL DEFAULT 'alternatif' COMMENT 'acuan = target resmi dashboard',
  `proyeksi_penghimpunan` bigint(20) DEFAULT NULL COMMENT 'asumsi awal skenario (NULL jika tidak ada)',
  `proyeksi_operasional` bigint(20) DEFAULT NULL,
  `catatan` varchar(255) DEFAULT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_skenario_kode` (`kode`)
) ENGINE=InnoDB AUTO_INCREMENT=3 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `skenario`
--

LOCK TABLES `skenario` WRITE;
/*!40000 ALTER TABLE `skenario` DISABLE KEYS */;
INSERT INTO `skenario` VALUES (1,'FIX_2026','Proyeksi Penyaluran 2026 (Fix)',2026,'acuan',NULL,NULL,'Target resmi: Rp50.889.075.890 dan 704.617 PM. Sumber: sheet program + PROGRAM (64M) Fix','2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,'REALISTIS_64M','Proyeksi Realistis 64 M (penyaluran 53 M)',2026,'alternatif',64000000000,11000000000,'Skenario awal: penghimpunan 64 M - operasional 11 M = penyaluran 53 M. Sumber: RUTINREGULER/KHUSUSINSIDENTIL/PERWAKILAN (64M)','2026-11-02 04:34:52','2026-11-02 04:34:52');
/*!40000 ALTER TABLE `skenario` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sop_library`
--

DROP TABLE IF EXISTS `sop_library`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sop_library` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tahun` year(4) NOT NULL,
  `departemen` varchar(50) NOT NULL,
  `jumlah` int(11) NOT NULL DEFAULT 0,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sop` (`tahun`,`departemen`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sop_library`
--

LOCK TABLES `sop_library` WRITE;
/*!40000 ALTER TABLE `sop_library` DISABLE KEYS */;
INSERT INTO `sop_library` VALUES (1,2026,'Marketing & Partnership',7,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(2,2026,'Program',14,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(3,2026,'Operations and Development',78,'2026-10-26 04:06:28','2026-10-26 04:06:28');
/*!40000 ALTER TABLE `sop_library` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `struktur_biaya`
--

DROP TABLE IF EXISTS `struktur_biaya`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `struktur_biaya` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `tahun` year(4) NOT NULL,
  `kategori` varchar(50) NOT NULL,
  `nominal` bigint(20) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_biaya` (`tahun`,`kategori`)
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `struktur_biaya`
--

LOCK TABLES `struktur_biaya` WRITE;
/*!40000 ALTER TABLE `struktur_biaya` DISABLE KEYS */;
INSERT INTO `struktur_biaya` VALUES (1,2025,'Beban Pegawai',4843372121,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(2,2025,'Beban Pengembangan',407161885,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(3,2025,'Beban Perjalanan Dinas',401691353,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(4,2025,'Beban Operasional Kantor',696675840,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(5,2025,'Beban Habis Pakai',574618764,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(6,2025,'Beban Cetak',76081285,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(7,2025,'Beban Administrasi',8715500,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(8,2025,'Beban Pajak',23104915,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(9,2025,'Beban BBM dan Tol',47714892,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(10,2025,'Beban Pengiriman',54826066,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(11,2025,'Beban Pengadaan Aset',121212614,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(12,2025,'Beban Perbaikan',148705934,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(13,2026,'Beban Pegawai',5776526709,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(14,2026,'Beban Pengembangan',493793525,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(15,2026,'Beban Perjalanan Dinas',377659087,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(16,2026,'Beban Operasional Kantor',809923491,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(17,2026,'Beban Habis Pakai',607637183,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(18,2026,'Beban Cetak',82317376,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(19,2026,'Beban Administrasi',6807900,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(20,2026,'Beban Pajak',25864915,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(21,2026,'Beban BBM dan Tol',78703824,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(22,2026,'Beban Pengiriman',78508211,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(23,2026,'Beban Pengadaan Aset',112987764,'2026-10-26 04:06:28','2026-10-26 04:06:28'),(24,2026,'Beban Perbaikan',230389397,'2026-10-26 04:06:28','2026-10-26 04:06:28');
/*!40000 ALTER TABLE `struktur_biaya` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sub_program`
--

DROP TABLE IF EXISTS `sub_program`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sub_program` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `program_id` int(11) NOT NULL,
  `nama` varchar(60) NOT NULL,
  `kategori` enum('pemberdayaan','pendistribusian') NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sub_program` (`program_id`,`nama`),
  CONSTRAINT `fk_sub_program_program` FOREIGN KEY (`program_id`) REFERENCES `program` (`id`) ON UPDATE CASCADE
) ENGINE=InnoDB AUTO_INCREMENT=25 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sub_program`
--

LOCK TABLES `sub_program` WRITE;
/*!40000 ALTER TABLE `sub_program` DISABLE KEYS */;
INSERT INTO `sub_program` VALUES (1,1,'Emas (Modal UMKM)','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,1,'Agropreneur','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(3,1,'LMI Preneur','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(4,2,'Beasiswa GenSI','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(5,2,'Beasiswa GenSMArt','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(6,2,'Akademi Berdaya','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(7,2,'SMP Tahfidz Ibnu Batutah','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(8,2,'Ruang Pintar','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(9,2,'Guru Millenial','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(10,2,'Bantuan Pendidikan','pendistribusian','2026-11-02 04:34:52','2026-11-02 04:34:52'),(11,3,'Green Indonesia Project','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(12,3,'Blue Carbon Ecosystem','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(13,3,'Bebas Sampah','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(14,3,'Lingkungan (belum dirinci)','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(15,4,'Kemanusiaan','pendistribusian','2026-11-02 04:34:52','2026-11-02 04:34:52'),(16,4,'Qurban','pendistribusian','2026-11-02 04:34:52','2026-11-02 04:34:52'),(17,4,'Ramadhan','pendistribusian','2026-11-02 04:34:52','2026-11-02 04:34:52'),(18,5,'Ambulance','pendistribusian','2026-11-02 04:34:52','2026-11-02 04:34:52'),(19,5,'CKG','pendistribusian','2026-11-02 04:34:52','2026-11-02 04:34:52'),(20,5,'Bantuan Kesehatan','pendistribusian','2026-11-02 04:34:52','2026-11-02 04:34:52'),(21,6,'DAI Inspiratif','pemberdayaan','2026-11-02 04:34:52','2026-11-02 04:34:52'),(22,6,'Kemitraan Dakwah','pendistribusian','2026-11-02 04:34:52','2026-11-02 04:34:52'),(23,6,'Sedekah Al Qur\'an','pendistribusian','2026-11-02 04:34:52','2026-11-02 04:34:52'),(24,6,'Ngabar (Ngaji Bareng)','pendistribusian','2026-11-02 04:34:52','2026-11-02 04:34:52');
/*!40000 ALTER TABLE `sub_program` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Table structure for table `sumber_dana`
--

DROP TABLE IF EXISTS `sumber_dana`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8 */;
CREATE TABLE `sumber_dana` (
  `id` int(11) NOT NULL AUTO_INCREMENT,
  `nama` varchar(30) NOT NULL,
  `created_at` timestamp NOT NULL DEFAULT current_timestamp(),
  `updated_at` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`id`),
  UNIQUE KEY `uq_sumber_dana_nama` (`nama`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `sumber_dana`
--

LOCK TABLES `sumber_dana` WRITE;
/*!40000 ALTER TABLE `sumber_dana` DISABLE KEYS */;
INSERT INTO `sumber_dana` VALUES (1,'Zakat','2026-11-02 04:34:52','2026-11-02 04:34:52'),(2,'Infaq Tidak Terikat','2026-11-02 04:34:52','2026-11-02 04:34:52'),(3,'Infaq Terikat','2026-11-02 04:34:52','2026-11-02 04:34:52'),(4,'Qurban','2026-11-02 04:34:52','2026-11-02 04:34:52'),(5,'CSR','2026-11-02 04:34:52','2026-11-02 04:34:52'),(6,'Ramadhan','2026-11-02 04:34:52','2026-11-02 04:34:52');
/*!40000 ALTER TABLE `sumber_dana` ENABLE KEYS */;
UNLOCK TABLES;

--
-- Temporary table structure for view `v_cek_proyeksi`
--

DROP TABLE IF EXISTS `v_cek_proyeksi`;
/*!50001 DROP VIEW IF EXISTS `v_cek_proyeksi`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_cek_proyeksi` AS SELECT
 1 AS `cek`,
  1 AS `nilai_db`,
  1 AS `nilai_excel`,
  1 AS `selisih`,
  1 AS `status` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `v_pengentasan`
--

DROP TABLE IF EXISTS `v_pengentasan`;
/*!50001 DROP VIEW IF EXISTS `v_pengentasan`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_pengentasan` AS SELECT
 1 AS `tahun`,
  1 AS `perwakilan`,
  1 AS `jumlah_jiwa`,
  1 AS `persen` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `v_proyeksi_bulanan_program`
--

DROP TABLE IF EXISTS `v_proyeksi_bulanan_program`;
/*!50001 DROP VIEW IF EXISTS `v_proyeksi_bulanan_program`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_proyeksi_bulanan_program` AS SELECT
 1 AS `skenario`,
  1 AS `bulan`,
  1 AS `program_id`,
  1 AS `program`,
  1 AS `nominal_reguler`,
  1 AS `nominal_khusus`,
  1 AS `nominal_total` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `v_proyeksi_perwakilan`
--

DROP TABLE IF EXISTS `v_proyeksi_perwakilan`;
/*!50001 DROP VIEW IF EXISTS `v_proyeksi_perwakilan`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_proyeksi_perwakilan` AS SELECT
 1 AS `skenario`,
  1 AS `perwakilan_id`,
  1 AS `perwakilan`,
  1 AS `tipe`,
  1 AS `nominal_total`,
  1 AS `penerima_manfaat` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `v_proyeksi_perwakilan_program`
--

DROP TABLE IF EXISTS `v_proyeksi_perwakilan_program`;
/*!50001 DROP VIEW IF EXISTS `v_proyeksi_perwakilan_program`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_proyeksi_perwakilan_program` AS SELECT
 1 AS `skenario`,
  1 AS `perwakilan`,
  1 AS `program`,
  1 AS `nominal` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `v_proyeksi_program`
--

DROP TABLE IF EXISTS `v_proyeksi_program`;
/*!50001 DROP VIEW IF EXISTS `v_proyeksi_program`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_proyeksi_program` AS SELECT
 1 AS `skenario`,
  1 AS `program_id`,
  1 AS `program`,
  1 AS `nominal_reguler`,
  1 AS `nominal_khusus`,
  1 AS `nominal_total`,
  1 AS `penerima_manfaat` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `v_proyeksi_sub_program`
--

DROP TABLE IF EXISTS `v_proyeksi_sub_program`;
/*!50001 DROP VIEW IF EXISTS `v_proyeksi_sub_program`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_proyeksi_sub_program` AS SELECT
 1 AS `skenario`,
  1 AS `program`,
  1 AS `sub_program_id`,
  1 AS `sub_program`,
  1 AS `kategori`,
  1 AS `nominal_reguler`,
  1 AS `nominal_khusus`,
  1 AS `nominal_total`,
  1 AS `penerima_manfaat` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `v_proyeksi_sumber_dana`
--

DROP TABLE IF EXISTS `v_proyeksi_sumber_dana`;
/*!50001 DROP VIEW IF EXISTS `v_proyeksi_sumber_dana`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_proyeksi_sumber_dana` AS SELECT
 1 AS `skenario`,
  1 AS `program`,
  1 AS `jenis_salur`,
  1 AS `sumber_dana`,
  1 AS `nominal` */;
SET character_set_client = @saved_cs_client;

--
-- Temporary table structure for view `v_proyeksi_total`
--

DROP TABLE IF EXISTS `v_proyeksi_total`;
/*!50001 DROP VIEW IF EXISTS `v_proyeksi_total`*/;
SET @saved_cs_client     = @@character_set_client;
SET character_set_client = utf8;
/*!50001 CREATE VIEW `v_proyeksi_total` AS SELECT
 1 AS `skenario`,
  1 AS `nominal`,
  1 AS `penerima_manfaat` */;
SET character_set_client = @saved_cs_client;

--
-- Final view structure for view `v_cek_proyeksi`
--

/*!50001 DROP VIEW IF EXISTS `v_cek_proyeksi`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_cek_proyeksi` AS select `c`.`cek` AS `cek`,`c`.`nilai_db` AS `nilai_db`,`c`.`nilai_excel` AS `nilai_excel`,`c`.`nilai_db` - `c`.`nilai_excel` AS `selisih`,if(`c`.`nilai_db` = `c`.`nilai_excel`,'OK','CEK') AS `status` from (select 'Total nominal FIX_2026 = target' AS `cek`,(select `v_proyeksi_total`.`nominal` from `v_proyeksi_total` where `v_proyeksi_total`.`skenario` = 'FIX_2026') AS `nilai_db`,50889075890 AS `nilai_excel` union all select 'Total PM FIX_2026 = target' AS `Total PM FIX_2026 = target`,(select `v_proyeksi_total`.`penerima_manfaat` from `v_proyeksi_total` where `v_proyeksi_total`.`skenario` = 'FIX_2026'),704617 AS `704617` union all select 'Nominal Ekonomi' AS `Nominal Ekonomi`,(select `v_proyeksi_program`.`nominal_total` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Ekonomi'),11081505010 AS `11081505010` union all select 'Nominal Pendidikan' AS `Nominal Pendidikan`,(select `v_proyeksi_program`.`nominal_total` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Pendidikan'),8618580000 AS `8618580000` union all select 'Nominal Lingkungan' AS `Nominal Lingkungan`,(select `v_proyeksi_program`.`nominal_total` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Lingkungan'),1060000000 AS `1060000000` union all select 'Nominal Kemanusiaan' AS `Nominal Kemanusiaan`,(select `v_proyeksi_program`.`nominal_total` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Kemanusiaan'),20220000880 AS `20220000880` union all select 'Nominal Kesehatan' AS `Nominal Kesehatan`,(select `v_proyeksi_program`.`nominal_total` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Kesehatan'),1800269120 AS `1800269120` union all select 'Nominal Dakwah' AS `Nominal Dakwah`,(select `v_proyeksi_program`.`nominal_total` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Dakwah'),8108720880 AS `8108720880` union all select 'PM Ekonomi' AS `PM Ekonomi`,(select `v_proyeksi_program`.`penerima_manfaat` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Ekonomi'),1937 AS `1937` union all select 'PM Pendidikan' AS `PM Pendidikan`,(select `v_proyeksi_program`.`penerima_manfaat` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Pendidikan'),51032 AS `51032` union all select 'PM Lingkungan' AS `PM Lingkungan`,(select `v_proyeksi_program`.`penerima_manfaat` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Lingkungan'),105000 AS `105000` union all select 'PM Kemanusiaan' AS `PM Kemanusiaan`,(select `v_proyeksi_program`.`penerima_manfaat` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Kemanusiaan'),463933 AS `463933` union all select 'PM Kesehatan' AS `PM Kesehatan`,(select `v_proyeksi_program`.`penerima_manfaat` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Kesehatan'),50665 AS `50665` union all select 'PM Dakwah' AS `PM Dakwah`,(select `v_proyeksi_program`.`penerima_manfaat` from `v_proyeksi_program` where `v_proyeksi_program`.`skenario` = 'FIX_2026' and `v_proyeksi_program`.`program` = 'Dakwah'),32050 AS `32050` union all select 'Total REALISTIS_64M (bulanan) = 53 M' AS `Total REALISTIS_64M (bulanan) = 53 M`,(select `v_proyeksi_total`.`nominal` from `v_proyeksi_total` where `v_proyeksi_total`.`skenario` = 'REALISTIS_64M'),53000000000 AS `53000000000` union all select 'REALISTIS_64M reguler (bulanan) = 10,6 M' AS `REALISTIS_64M reguler (bulanan) = 10,6 M`,(select cast(sum(`proyeksi_bulanan`.`nominal`) as signed) from `proyeksi_bulanan` where `proyeksi_bulanan`.`skenario_id` = 2 and `proyeksi_bulanan`.`jenis_salur` = 'reguler'),10600000000 AS `10600000000` union all select 'REALISTIS_64M khusus (bulanan) = 42,4 M' AS `REALISTIS_64M khusus (bulanan) = 42,4 M`,(select cast(sum(`proyeksi_bulanan`.`nominal`) as signed) from `proyeksi_bulanan` where `proyeksi_bulanan`.`skenario_id` = 2 and `proyeksi_bulanan`.`jenis_salur` = 'khusus'),42400000000 AS `42400000000` union all select 'REALISTIS_64M perwakilan x program = 53 M' AS `REALISTIS_64M perwakilan x program = 53 M`,(select cast(sum(`proyeksi_perwakilan_program`.`nominal`) as signed) from `proyeksi_perwakilan_program` where `proyeksi_perwakilan_program`.`skenario_id` = 2),53000000000 AS `53000000000` union all select 'Pengentasan total jiwa = 2.500' AS `Pengentasan total jiwa = 2.500`,(select cast(sum(`pengentasan_perwakilan`.`jumlah_jiwa`) as signed) from `pengentasan_perwakilan` where `pengentasan_perwakilan`.`tahun` = 2026),2500 AS `2500`) `c` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_pengentasan`
--

/*!50001 DROP VIEW IF EXISTS `v_pengentasan`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_pengentasan` AS select `e`.`tahun` AS `tahun`,`w`.`nama` AS `perwakilan`,`e`.`jumlah_jiwa` AS `jumlah_jiwa`,cast(round(`e`.`jumlah_jiwa` * 100 / `t`.`total`,2) as double) AS `persen` from ((`pengentasan_perwakilan` `e` join `perwakilan` `w` on(`w`.`id` = `e`.`perwakilan_id`)) join (select `pengentasan_perwakilan`.`tahun` AS `tahun`,sum(`pengentasan_perwakilan`.`jumlah_jiwa`) AS `total` from `pengentasan_perwakilan` group by `pengentasan_perwakilan`.`tahun`) `t` on(`t`.`tahun` = `e`.`tahun`)) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_proyeksi_bulanan_program`
--

/*!50001 DROP VIEW IF EXISTS `v_proyeksi_bulanan_program`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_proyeksi_bulanan_program` AS select `s`.`kode` AS `skenario`,`b`.`bulan` AS `bulan`,`p`.`id` AS `program_id`,`p`.`nama` AS `program`,cast(sum(case when `b`.`jenis_salur` = 'reguler' then `b`.`nominal` else 0 end) as signed) AS `nominal_reguler`,cast(sum(case when `b`.`jenis_salur` = 'khusus' then `b`.`nominal` else 0 end) as signed) AS `nominal_khusus`,cast(sum(`b`.`nominal`) as signed) AS `nominal_total` from ((`proyeksi_bulanan` `b` join `skenario` `s` on(`s`.`id` = `b`.`skenario_id`)) join `program` `p` on(`p`.`id` = `b`.`program_id`)) group by `s`.`kode`,`b`.`bulan`,`p`.`id`,`p`.`nama` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_proyeksi_perwakilan`
--

/*!50001 DROP VIEW IF EXISTS `v_proyeksi_perwakilan`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_proyeksi_perwakilan` AS select `s`.`kode` AS `skenario`,`w`.`id` AS `perwakilan_id`,`w`.`nama` AS `perwakilan`,`w`.`tipe` AS `tipe`,cast(sum(`a`.`nominal`) as signed) AS `nominal_total`,cast(round(sum(`a`.`penerima_manfaat`),0) as signed) AS `penerima_manfaat` from ((`proyeksi_alokasi` `a` join `skenario` `s` on(`s`.`id` = `a`.`skenario_id`)) join `perwakilan` `w` on(`w`.`id` = `a`.`perwakilan_id`)) group by `s`.`kode`,`w`.`id`,`w`.`nama`,`w`.`tipe` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_proyeksi_perwakilan_program`
--

/*!50001 DROP VIEW IF EXISTS `v_proyeksi_perwakilan_program`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_proyeksi_perwakilan_program` AS select `s`.`kode` AS `skenario`,`w`.`nama` AS `perwakilan`,`p`.`nama` AS `program`,`x`.`nominal` AS `nominal` from (((`proyeksi_perwakilan_program` `x` join `skenario` `s` on(`s`.`id` = `x`.`skenario_id`)) join `perwakilan` `w` on(`w`.`id` = `x`.`perwakilan_id`)) join `program` `p` on(`p`.`id` = `x`.`program_id`)) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_proyeksi_program`
--

/*!50001 DROP VIEW IF EXISTS `v_proyeksi_program`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_proyeksi_program` AS select `s`.`kode` AS `skenario`,`p`.`id` AS `program_id`,`p`.`nama` AS `program`,cast(sum(case when `a`.`jenis_salur` = 'reguler' then `a`.`nominal` else 0 end) as signed) AS `nominal_reguler`,cast(sum(case when `a`.`jenis_salur` = 'khusus' then `a`.`nominal` else 0 end) as signed) AS `nominal_khusus`,cast(sum(`a`.`nominal`) as signed) AS `nominal_total`,cast(round(sum(`a`.`penerima_manfaat`),0) as signed) AS `penerima_manfaat` from (((`proyeksi_alokasi` `a` join `skenario` `s` on(`s`.`id` = `a`.`skenario_id`)) join `sub_program` `sp` on(`sp`.`id` = `a`.`sub_program_id`)) join `program` `p` on(`p`.`id` = `sp`.`program_id`)) group by `s`.`kode`,`p`.`id`,`p`.`nama` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_proyeksi_sub_program`
--

/*!50001 DROP VIEW IF EXISTS `v_proyeksi_sub_program`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_proyeksi_sub_program` AS select `s`.`kode` AS `skenario`,`p`.`nama` AS `program`,`sp`.`id` AS `sub_program_id`,`sp`.`nama` AS `sub_program`,`sp`.`kategori` AS `kategori`,cast(sum(case when `a`.`jenis_salur` = 'reguler' then `a`.`nominal` else 0 end) as signed) AS `nominal_reguler`,cast(sum(case when `a`.`jenis_salur` = 'khusus' then `a`.`nominal` else 0 end) as signed) AS `nominal_khusus`,cast(sum(`a`.`nominal`) as signed) AS `nominal_total`,cast(round(sum(`a`.`penerima_manfaat`),0) as signed) AS `penerima_manfaat` from (((`proyeksi_alokasi` `a` join `skenario` `s` on(`s`.`id` = `a`.`skenario_id`)) join `sub_program` `sp` on(`sp`.`id` = `a`.`sub_program_id`)) join `program` `p` on(`p`.`id` = `sp`.`program_id`)) group by `s`.`kode`,`p`.`nama`,`sp`.`id`,`sp`.`nama`,`sp`.`kategori` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_proyeksi_sumber_dana`
--

/*!50001 DROP VIEW IF EXISTS `v_proyeksi_sumber_dana`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_proyeksi_sumber_dana` AS select `s`.`kode` AS `skenario`,`p`.`nama` AS `program`,`d`.`jenis_salur` AS `jenis_salur`,`sd`.`nama` AS `sumber_dana`,`d`.`nominal` AS `nominal` from (((`proyeksi_sumber_dana` `d` join `skenario` `s` on(`s`.`id` = `d`.`skenario_id`)) join `program` `p` on(`p`.`id` = `d`.`program_id`)) join `sumber_dana` `sd` on(`sd`.`id` = `d`.`sumber_dana_id`)) */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;

--
-- Final view structure for view `v_proyeksi_total`
--

/*!50001 DROP VIEW IF EXISTS `v_proyeksi_total`*/;
/*!50001 SET @saved_cs_client          = @@character_set_client */;
/*!50001 SET @saved_cs_results         = @@character_set_results */;
/*!50001 SET @saved_col_connection     = @@collation_connection */;
/*!50001 SET character_set_client      = utf8mb4 */;
/*!50001 SET character_set_results     = utf8mb4 */;
/*!50001 SET collation_connection      = utf8mb4_general_ci */;
/*!50001 CREATE ALGORITHM=UNDEFINED */
/*!50013 DEFINER=`root`@`localhost` SQL SECURITY DEFINER */
/*!50001 VIEW `v_proyeksi_total` AS select `s`.`kode` AS `skenario`,cast(sum(`a`.`nominal`) as signed) AS `nominal`,cast(round(sum(`a`.`penerima_manfaat`),0) as signed) AS `penerima_manfaat` from (`proyeksi_alokasi` `a` join `skenario` `s` on(`s`.`id` = `a`.`skenario_id`)) group by `s`.`kode` union all select `s`.`kode` AS `kode`,cast(sum(`b`.`nominal`) as signed) AS `CAST(SUM(b.nominal) AS SIGNED)`,NULL AS `NULL` from (`proyeksi_bulanan` `b` join `skenario` `s` on(`s`.`id` = `b`.`skenario_id`)) group by `s`.`kode` */;
/*!50001 SET character_set_client      = @saved_cs_client */;
/*!50001 SET character_set_results     = @saved_cs_results */;
/*!50001 SET collation_connection      = @saved_col_connection */;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*!40111 SET SQL_NOTES=@OLD_SQL_NOTES */;

-- Dump completed on 2026-11-04  7:10:34
