package com.renta_facil.controller;

import com.renta_facil.model.Vehiculo;
import com.renta_facil.repository.VehiculoRepository;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/vehiculos")
@CrossOrigin(origins = "*")
public class VehiculoController {

    private final VehiculoRepository vehiculoRepository;

    public VehiculoController(VehiculoRepository vehiculoRepository) {
        this.vehiculoRepository = vehiculoRepository;
    }

    @GetMapping
    public List<Vehiculo> listarTodos() {
        return vehiculoRepository.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Vehiculo> obtenerPorId(@PathVariable Long id) {
        return vehiculoRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Vehiculo> crear(@Valid @RequestBody Vehiculo vehiculo) {
        Vehiculo guardado = vehiculoRepository.save(vehiculo);
        return ResponseEntity.status(HttpStatus.CREATED).body(guardado);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Vehiculo> actualizar(@PathVariable Long id, @Valid @RequestBody Vehiculo vehiculo) {
        return vehiculoRepository.findById(id)
                .map(existente -> {
                    existente.setModelo(vehiculo.getModelo());
                    existente.setCategoria(vehiculo.getCategoria());
                    existente.setDescripcion(vehiculo.getDescripcion());
                    existente.setPrecioPorDia(vehiculo.getPrecioPorDia());
                    existente.setUnidadesDisponibles(vehiculo.getUnidadesDisponibles());
                    return ResponseEntity.ok(vehiculoRepository.save(existente));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(@PathVariable Long id) {
        if (!vehiculoRepository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        vehiculoRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/por-categoria")
    public List<Vehiculo> buscarPorCategoriaConDisponibilidad(
            @RequestParam String categoria,
            @RequestParam Integer unidadesMinimas) {
        return vehiculoRepository.findByCategoriaAndUnidadesDisponiblesGreaterThan(categoria, unidadesMinimas);
    }

    @GetMapping("/por-precio")
    public List<Vehiculo> buscarPorRangoDePrecio(
            @RequestParam Double min,
            @RequestParam Double max) {
        return vehiculoRepository.findByPrecioPorDiaBetweenOrderByPrecioPorDiaAsc(min, max);
    }

    @GetMapping("/buscar")
    public List<Vehiculo> buscarPorModelo(@RequestParam String modelo) {
        return vehiculoRepository.findByModeloContainingIgnoreCase(modelo);
    }
}
