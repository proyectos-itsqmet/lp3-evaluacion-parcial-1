package com.renta_facil.repository;

import com.renta_facil.model.Vehiculo;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VehiculoRepository extends JpaRepository<Vehiculo, Long> {

    List<Vehiculo> findByCategoriaAndUnidadesDisponiblesGreaterThan(String categoria, Integer unidadesDisponibles);

    List<Vehiculo> findByPrecioPorDiaBetweenOrderByPrecioPorDiaAsc(Double precioMinimo, Double precioMaximo);

    List<Vehiculo> findByModeloContainingIgnoreCase(String modelo);
}
