package com.cstech.cms.seeder;

import com.cstech.cms.entity.Vehicle;
import com.cstech.cms.repository.VehicleRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class VehicleDataSeeder implements CommandLineRunner {

    private final VehicleRepository vehicleRepository;

    @Override
    public void run(String... args) {
        if (vehicleRepository.count() == 0) {
            log.info("Seeding vehicle data...");
            List<Vehicle> vehicles = new ArrayList<>();

            String market = "India";
            String vehicleType = "4-Wheeler (Passenger & Fleet)";

            // Tata Motors
            addVehicles(vehicles, market, vehicleType, "Tata Motors",
                    List.of("Nexon EV (Prime / Max / Facelift)", "Punch EV", "Tiago EV", "Tigor EV (Private Owners)", "Curvv EV", "Harrier EV"),
                    "Mass Passenger", "Type 2", "CCS2", "320V-400V");

            // JSW MG Motor India
            addVehicles(vehicles, market, vehicleType, "JSW MG Motor India",
                    List.of("Windsor EV", "ZS EV", "Comet EV", "Cyberster"),
                    "Mass & Premium Passenger", "Type 2", "CCS2", "300V-400V");

            // Mahindra & Mahindra
            addVehicles(vehicles, market, vehicleType, "Mahindra & Mahindra",
                    List.of("XUV400 EV", "BE 6 (BE 6e)", "XEV 9e", "XEV 9S"),
                    "Mass & Premium SUV", "Type 2", "CCS2", "350V-400V");

            // Maruti Suzuki
            addVehicles(vehicles, market, vehicleType, "Maruti Suzuki",
                    List.of("e Vitara"),
                    "Mass Passenger SUV", "Type 2", "CCS2", "350V-400V");

            // Toyota
            addVehicles(vehicles, market, vehicleType, "Toyota",
                    List.of("Urban Cruiser Ebella"),
                    "Mass Passenger SUV", "Type 2", "CCS2", "350V-400V");

            // Hyundai
            addVehicles(vehicles, market, vehicleType, "Hyundai",
                    List.of("Creta Electric", "Ioniq 5", "Kona Electric (Legacy)"),
                    "Mass & Premium Passenger", "Type 2", "CCS2", "350V-800V");

            // BYD
            addVehicles(vehicles, market, vehicleType, "BYD (Build Your Dreams)",
                    List.of("Atto 3", "Seal", "E6", "eMAX 7", "Sealion 7"),
                    "Premium Passenger", "Type 2", "CCS2", "400V-700V");

            // Kia India
            addVehicles(vehicles, market, vehicleType, "Kia India",
                    List.of("EV6", "EV9"),
                    "Luxury Passenger", "Type 2", "CCS2", "800V");

            // Citroen India
            addVehicles(vehicles, market, vehicleType, "Citroen India",
                    List.of("eC3", "eC3 X"),
                    "Mass Passenger", "Type 2", "CCS2", "300V");

            // VinFast India
            addVehicles(vehicles, market, vehicleType, "VinFast India",
                    List.of("VF 6", "VF 7"),
                    "Premium Passenger", "Type 2", "CCS2", "350V-400V");

            // Luxury Brands (BMW / Mini / Rolls-Royce)
            addVehicles(vehicles, market, vehicleType, "Luxury Brands (BMW / Mini / Rolls-Royce)",
                    List.of("BMW iX1", "BMW iX", "BMW i4", "BMW i7", "Mini Cooper SE", "Rolls-Royce Spectre"),
                    "Luxury & Ultra-Luxury", "Type 2", "CCS2", "400V-800V");

            // Luxury Brands (Mercedes-Benz)
            addVehicles(vehicles, market, vehicleType, "Luxury Brands (Mercedes-Benz)",
                    List.of("EQA", "EQB", "EQE SUV", "EQS Sedan", "EQS SUV"),
                    "Luxury", "Type 2", "CCS2", "400V");

            // Luxury Brands (Audi / Porsche / Volvo)
            addVehicles(vehicles, market, vehicleType, "Luxury Brands (Audi / Porsche / Volvo)",
                    List.of("Audi Q8 e-tron", "Audi e-tron GT", "Porsche Taycan", "Porsche Macan EV", "Volvo XC40 Recharge", "Volvo C40 Recharge"),
                    "Luxury", "Type 2", "CCS2", "400V-800V");

            // Legacy Commercial / Fleet
            addVehicles(vehicles, market, vehicleType, "Legacy Commercial / Fleet",
                    List.of("Mahindra eVerito", "Tata Tigor EV (Xpres-T Fleet Edition)"),
                    "Commercial Fleet Only", "Bharat AC001", "GB/T (Bharat DC001)", "72V-100V");

            vehicleRepository.saveAll(vehicles);
            log.info("Successfully seeded {} vehicle models.", vehicles.size());
        }
    }

    private void addVehicles(List<Vehicle> list, String market, String vehicleType, String brand, List<String> models,
                             String segment, String ac, String dc, String voltage) {
        for (String model : models) {
            list.add(Vehicle.builder()
                    .market(market)
                    .vehicleType(vehicleType)
                    .brand(brand)
                    .model(model)
                    .segment(segment)
                    .acConnector(ac)
                    .dcConnector(dc)
                    .nativeVoltageRange(voltage)
                    .build());
        }
    }
}
