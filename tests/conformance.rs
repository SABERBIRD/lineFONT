use linefont::Engine;
use serde_json::Value;
use std::io;

fn main() {
    let mut input = io::stdin().lines();
    let catalog: Value = serde_json::from_str(&input.next().unwrap().unwrap()).unwrap();
    let engine = Engine::new(serde_json::from_value(catalog["fonts"].clone()).unwrap()).unwrap();
    let request = serde_json::from_str(&input.next().unwrap().unwrap()).unwrap();
    let result = engine.layout(request).unwrap();
    println!("{}", serde_json::to_string(&result).unwrap());
}
