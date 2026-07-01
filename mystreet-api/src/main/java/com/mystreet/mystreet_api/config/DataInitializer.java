package com.mystreet.mystreet_api.config;

import com.mystreet.mystreet_api.entity.*;
import com.mystreet.mystreet_api.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.*;

@Configuration
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final ProductRepository productRepository;
    private final OrderRepository orderRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {

        if (userRepository.count() > 0) return;

        System.out.println("Loading Demo Seed Data...");

        List<User> users = seedUsers();
        List<Product> products = seedProducts();
        seedOrders(users, products);

        System.out.println("Demo Data Loaded!");
    }

    // ================= USERS =================

    private List<User> seedUsers() {

        List<User> users = new ArrayList<>();

        // Admin
        User admin = new User();
        admin.setName("admin");
        admin.setEmail("admin@mystreet.com");
        admin.setPasswordHash(passwordEncoder.encode("admin@MyStreet"));
        admin.setAdmin(true);
        users.add(admin);

        // 5 demo users
        for (int i = 1; i <= 5; i++) {
            User user = new User();
            user.setName("user" + i);
            user.setEmail("user" + i + "@mystreet.com");
            user.setPasswordHash(passwordEncoder.encode("user@MyStreet" + i));
            user.setAdmin(false);
            users.add(user);
        }

        return userRepository.saveAll(users);
    }

    // ================= PRODUCTS =================

    private List<Product> seedProducts() {

        if (productRepository.count() > 0) {
            return productRepository.findAll();
        }

        List<Product> products = new ArrayList<>();

        products.add(createProduct("iPhone 15 Pro", "Apple flagship smartphone", 129999.0));
        products.add(createProduct("Samsung Galaxy S24", "Samsung premium smartphone", 99999.0));
        products.add(createProduct("MacBook Air M3", "Lightweight Apple laptop", 139999.0));
        products.add(createProduct("Dell XPS 15", "High performance Windows laptop", 159999.0));
        products.add(createProduct("Sony WH-1000XM5", "Noise cancelling headphones", 29999.0));
        products.add(createProduct("Nike Air Max", "Comfortable running shoes", 8999.0));
        products.add(createProduct("Adidas Ultraboost", "Premium sports shoes", 11999.0));
        products.add(createProduct("Apple Watch Series 9", "Smart fitness watch", 45999.0));
        products.add(createProduct("Samsung Galaxy Tab", "Android tablet", 34999.0));
        products.add(createProduct("Canon EOS R6", "Professional mirrorless camera", 199999.0));
        products.add(createProduct("JBL Flip 6", "Portable Bluetooth speaker", 11999.0));
        products.add(createProduct("HP Pavilion", "Mid-range laptop", 69999.0));
        products.add(createProduct("Lenovo ThinkPad", "Business laptop", 84999.0));
        products.add(createProduct("Boat Rockerz 550", "Budget headphones", 2999.0));
        products.add(createProduct("Puma Running Shoes", "Lightweight sports shoes", 7499.0));
        products.add(createProduct("Mi Smart TV 55\"", "4K Ultra HD Smart TV", 54999.0));
        products.add(createProduct("OnePlus 12", "Flagship killer smartphone", 64999.0));
        products.add(createProduct("Asus ROG Laptop", "Gaming laptop", 179999.0));
        products.add(createProduct("Fossil Gen 6", "Smartwatch", 22999.0));
        products.add(createProduct("Amazon Echo Dot", "Smart home assistant", 4499.0));

        return productRepository.saveAll(products);
    }

    private Product createProduct(String name, String desc, Double price) {
        Product product = new Product();
        product.setName(name);
        product.setDescription(desc);
        product.setPrice(price);
        product.setActive(true);
        return product;
    }

    // ================= ORDERS =================

    private void seedOrders(List<User> users, List<Product> products) {

        if (orderRepository.count() > 0) return;

        List<User> normalUsers = users.stream()
                .filter(u -> !u.isAdmin())
                .toList();

        Random random = new Random();

        for (User user : normalUsers) {

            int numberOfOrders = random.nextInt(2) + 1; // 1-2 orders per user

            for (int i = 0; i < numberOfOrders; i++) {

                Order order = new Order();
                order.setUserEmail(user.getEmail());
                order.setOrderDate(LocalDateTime.now().minusDays(random.nextInt(10)));
                order.setShippingAddress(createShippingAddress(user, random));

                // Assign random valid status
                OrderStatus status = OrderStatus.values()[random.nextInt(OrderStatus.values().length)];
                order.setStatus(status);

                List<OrderItem> orderItems = new ArrayList<>();
                double totalCost = 0.0;

                int numberOfItems = random.nextInt(3) + 1; // 1-3 items

                for (int j = 0; j < numberOfItems; j++) {

                    Product product = products.get(random.nextInt(products.size()));

                    int quantity = random.nextInt(2) + 1;

                    double priceSnapshot = product.getPrice();
                    double itemTotal = priceSnapshot * quantity;

                    OrderItem item = new OrderItem();
                    item.setProductId(product.getId());
                    item.setProductName(product.getName());      // snapshot
                    item.setQuantity(quantity);
                    item.setPrice(priceSnapshot);      // snapshot
                    item.setItemTotal(itemTotal);      // snapshot
                    item.setOrder(order);

                    totalCost += itemTotal;
                    orderItems.add(item);
                }

                order.setItems(orderItems);
                order.setTotalCost(totalCost);

                orderRepository.save(order); // cascade saves items
            }
        }
    }

    private ShippingAddress createShippingAddress(User user, Random random) {

        List<String> cities = List.of("Mumbai", "Bengaluru", "Delhi", "Pune", "Hyderabad");
        List<String> states = List.of("Maharashtra", "Karnataka", "Delhi", "Maharashtra", "Telangana");
        List<String> localities = List.of("MG Road", "Link Road", "Brigade Road", "Park Street", "Ring Road");

        int index = random.nextInt(cities.size());

        ShippingAddress address = new ShippingAddress();
        address.setFullName(user.getName());
        address.setPhoneNumber("98765" + String.format("%05d", random.nextInt(100000)));
        address.setAddressLine1((random.nextInt(900) + 100) + ", " + localities.get(index));
        address.setAddressLine2("Near MyStreet Store");
        address.setCity(cities.get(index));
        address.setState(states.get(index));
        address.setPostalCode(String.format("%06d", random.nextInt(900000) + 100000));
        address.setCountry("India");

        return address;
    }
}
